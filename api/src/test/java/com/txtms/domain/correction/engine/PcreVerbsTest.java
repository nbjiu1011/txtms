package com.txtms.domain.correction.engine;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Arrays;
import java.util.List;

import org.junit.jupiter.api.Test;

/** The PCRE exclude idiom {@code …(*SKIP)(*FAIL)|…} on the Java engine. */
class PcreVerbsTest {

    private static CorrectionRule pattern(String id, String original, String recommended) {
        return new CorrectionRule(id, null, null, original, recommended, "라벨 " + id, "설명 " + id);
    }

    private static List<String> run(String text, CorrectionRule... rules) {
        return CorrectionEngine.compile(Arrays.asList(rules), Duration.ofSeconds(2)).run(text).stream()
                .map(f -> f.matchedText() + f.options().stream()
                        .map(o -> o.recommended() == null ? "" : " → " + o.recommended()).findFirst().orElse(""))
                .toList();
    }

    @Test
    void withoutVerbsThePatternIsUnchanged() {
        assertThat(PcreVerbs.translate("(a|b)[(*]\\(*c")).isEqualTo(new PcreVerbs.Translated("(a|b)[(*]\\(*c", false, -1));
    }

    @Test
    void rewritesExcludedAlternativesAndMarksTheWantedOnes() {
        PcreVerbs.Translated t = PcreVerbs.translate("\"[^\"]*\"(*SKIP)(*FAIL)|x(*SKIP)(*F)|(오타)|틀림");
        assertThat(t.pattern()).isEqualTo("\"[^\"]*\"|x|(?:(오타)|틀림)(?<txtmsKeep>)");
        assertThat(t.excludes()).isTrue();
        assertThat(t.verbAt()).isEqualTo(7);
    }

    @Test
    void skipsWhatTheExcludedAlternativeCoversAndKeepsGroupNumbers() {
        CorrectionRule rule = pattern("q", "\"[^\"]*\"(*SKIP)(*FAIL)|(오)(타)", "$2$1");
        assertThat(run("오타 \"오타\" 오타", rule)).containsExactly("오타 → 타오", "오타 → 타오");
        // a reference to the marker group is still "a group that does not exist"
        assertThatThrownBy(() -> CorrectionEngine.validate(pattern("q", "a(*SKIP)(*F)|(b)", "$2")))
                .hasMessageContaining("$2");
    }

    @Test
    void rejectsVerbsOutsideTheSupportedShape() {
        assertThatThrownBy(() -> PcreVerbs.translate("a(*PRUNE)b|c"))
                .hasMessage("original_pattern 정규식 오류: 지원하지 않는 PCRE 문법 (*PRUNE) — 맨 바깥 갈래 끝의 (*SKIP)(*FAIL)만 "
                        + "쓸 수 있습니다 (위치 1)");
        assertThatThrownBy(() -> PcreVerbs.translate("(?:a(*SKIP)(*FAIL)|b)"))
                .hasMessageContaining("지원하지 않는 PCRE 문법 (*SKIP) — 맨 바깥 갈래 끝의 (*SKIP)(*FAIL)만");
        assertThatThrownBy(() -> PcreVerbs.translate("(*UTF)abc")).hasMessageContaining("(*UTF)");
        assertThatThrownBy(() -> PcreVerbs.translate("b|a(*SKIP)(*FAIL)|c"))
                .hasMessageContaining("제외할 표현((*SKIP)(*FAIL) 앞)은 찾을 표현보다 앞에 두세요");
        assertThatThrownBy(() -> PcreVerbs.translate("a(*SKIP)(*FAIL)"))
                .hasMessageContaining("(*SKIP)(*FAIL) 뒤에 찾을 표현이 없습니다");
    }

    @Test
    void syntaxErrorAfterAVerbHasNoMisleadingPosition() {
        assertThatThrownBy(() -> CorrectionEngine.validate(pattern("q", "a(*SKIP)(*FAIL)|(b", null)))
                .hasMessageStartingWith("original_pattern 정규식 오류: ")
                .hasMessageNotContaining("위치");
    }

    /** The customer's three patterns (2026-10-27, written on regex101 PCRE2) and what they find. */
    @Test
    void customerPatterns() throws IOException {
        List<String> patterns;
        try (InputStream in = getClass().getResourceAsStream("/correction/pcre-skip-fail-patterns.txt")) {
            patterns = new String(in.readAllBytes(), StandardCharsets.UTF_8).lines().filter(s -> !s.isBlank())
                    .toList();
        }
        CorrectionRule time = pattern("time", patterns.get(0), null);
        CorrectionRule range = pattern("range", patterns.get(1), null);
        CorrectionRule date = pattern("date", patterns.get(2), "$2/$3/$4");

        // 1) times: standard 오전·오후 N시 and ranges are excluded
        assertThat(run("상담 시간은 오전 10시입니다", time)).isEmpty();
        assertThat(run("오후 3시 30분에 시작합니다", time)).isEmpty();
        assertThat(run("오전 10시부터 오후 2시까지", time)).isEmpty();
        assertThat(run("새벽 3시 10분 점검", time)).containsExactly("새벽 3시 10분");

        // 2) time ranges: standard 오전 9시~오후 6시 is excluded
        assertThat(run("오전 9시~오후 6시", range)).isEmpty();
        assertThat(run("10시~12시 사이", range)).containsExactly("10시~12시");
        assertThat(run("9시-18시 운영", range)).containsExactly("9시-18시");

        // 3) date ranges: standard forms are excluded; $1 is the named group (year), $2–$4 the customer's groups
        assertThat(run("기간: 2026. 1. 5.~1. 10.", date)).isEmpty();
        assertThat(run("기간: 2026. 1. 5.~2027. 1. 3.", date)).isEmpty();
        assertThat(run("기간: 2026. 1. 5.~2026. 1. 10.", date)).containsExactly("2026. 1. 5.~2026. 1. 10. → 2026/~/2026");
        assertThat(run("2026.10.27 ~ 2026.11.3", date)).containsExactly("2026.10.27 ~ 2026.11.3 → 2026/~/2026");
        assertThat(run("'26. 1. 5. 부터 1. 10.까지", date)).containsExactly("'26. 1. 5. 부터 1. 10.까지 → '26/부터/");
        assertThat(run("10.27~11.3", date)).containsExactly("10.27~11.3 → /~/");
    }
}
