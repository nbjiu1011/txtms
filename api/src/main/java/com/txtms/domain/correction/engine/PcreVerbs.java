package com.txtms.domain.correction.engine;

import java.util.ArrayList;
import java.util.List;

/**
 * Support for the PCRE "exclude" idiom on {@link java.util.regex.Pattern}, which has no backtracking verbs.
 * Customers write their patterns on PCRE2 (regex101, PHP) and use
 *
 * <pre>
 *   excluded(*SKIP)(*FAIL)|excluded2(*SKIP)(*F)|wanted
 * </pre>
 *
 * meaning: where an excluded alternative matches, skip past it; report only the wanted alternatives. With the verbs
 * removed, {@code Matcher.find} already behaves like {@code (*SKIP)}: an excluded alternative is tried first at each
 * position and, when it matches, the next search starts at its end. So the pattern becomes
 * {@code excluded|excluded2|(?:wanted)(?<txtmsKeep>)} and a match counts only when the empty marker group took part.
 * The marker is the last group, so the customer's group numbers ($1, $2 …) stay as written.
 *
 * <p>Only this shape is supported: verbs at the end of top-level alternatives that all come before the wanted ones.
 * Any other verb ({@code (*PRUNE)}, {@code (*COMMIT)}, a verb inside a group, start options such as {@code (*UTF)})
 * is rejected with its position rather than silently behaving differently from PCRE.
 */
public final class PcreVerbs {

    /** Name of the marker group of the wanted alternatives. */
    public static final String KEEP = "txtmsKeep";

    private static final List<String> SKIP_FAIL = List.of("(*SKIP)(*FAIL)", "(*SKIP)(*F)");

    /**
     * @param pattern  pattern for {@link java.util.regex.Pattern}
     * @param excludes whether wanted matches must be told apart by {@link #KEEP}
     * @param verbAt   position of the first removed verb in the original pattern (-1 without verbs); positions of
     *                 syntax errors before it are the same in both patterns
     */
    public record Translated(String pattern, boolean excludes, int verbAt) {
    }

    private PcreVerbs() {
    }

    /**
     * Rewrites the exclude idiom; a pattern without verbs is returned unchanged.
     *
     * @throws IllegalArgumentException for a verb outside the supported shape (message in Korean, with position)
     */
    public static Translated translate(String pattern) {
        List<int[]> alternatives = new ArrayList<>(); // [start, end) of each top-level alternative
        List<Integer> verbs = new ArrayList<>();
        int depth = 0;
        int start = 0;
        int i = 0;
        int n = pattern.length();
        while (i < n) {
            char c = pattern.charAt(i);
            if (c == '\\') {
                if (i + 1 < n && pattern.charAt(i + 1) == 'Q') {
                    int end = pattern.indexOf("\\E", i + 2);
                    i = end < 0 ? n : end + 2;
                } else {
                    i += 2;
                }
                continue;
            }
            if (c == '[') {
                i = classEnd(pattern, i);
                continue;
            }
            if (c == '(' && i + 1 < n && pattern.charAt(i + 1) == '*') {
                // a verb has no nested parentheses: its ')' does not close a group
                verbs.add(i);
                int close = pattern.indexOf(')', i);
                i = close < 0 ? n : close + 1;
                continue;
            } else if (c == '(') {
                depth++;
            } else if (c == ')') {
                depth--;
            } else if (c == '|' && depth == 0) {
                alternatives.add(new int[] {start, i});
                start = i + 1;
            }
            i++;
        }
        alternatives.add(new int[] {start, n});
        if (verbs.isEmpty()) {
            return new Translated(pattern, false, -1);
        }

        List<String> excluded = new ArrayList<>();
        List<String> wanted = new ArrayList<>();
        List<Integer> accepted = new ArrayList<>();
        for (int[] alt : alternatives) {
            String text = pattern.substring(alt[0], alt[1]);
            String idiom = SKIP_FAIL.stream().filter(text::endsWith).findFirst().orElse(null);
            if (idiom != null) {
                int at = alt[1] - idiom.length();
                if (!wanted.isEmpty()) {
                    throw unsupported(at, "제외할 표현((*SKIP)(*FAIL) 앞)은 찾을 표현보다 앞에 두세요");
                }
                accepted.add(at);
                accepted.add(at + "(*SKIP)".length());
                excluded.add(text.substring(0, text.length() - idiom.length()));
            } else {
                wanted.add(text);
            }
        }
        for (int at : verbs) {
            if (!accepted.contains(at)) {
                int close = pattern.indexOf(')', at);
                String verb = pattern.substring(at, close < 0 ? pattern.length() : close + 1);
                throw unsupported(at, "지원하지 않는 PCRE 문법 " + verb
                        + " — 맨 바깥 갈래 끝의 (*SKIP)(*FAIL)만 쓸 수 있습니다");
            }
        }
        if (wanted.isEmpty()) {
            throw unsupported(verbs.getFirst(), "(*SKIP)(*FAIL) 뒤에 찾을 표현이 없습니다");
        }
        String javaPattern = String.join("|", excluded) + "|(?:" + String.join("|", wanted) + ")(?<" + KEEP + ">)";
        return new Translated(javaPattern, true, verbs.getFirst());
    }

    /** Index just after the character class starting at {@code open} (a leading ']' is literal, as in PCRE). */
    private static int classEnd(String pattern, int open) {
        int i = open + 1;
        if (i < pattern.length() && pattern.charAt(i) == '^') {
            i++;
        }
        if (i < pattern.length() && pattern.charAt(i) == ']') {
            i++;
        }
        while (i < pattern.length()) {
            char c = pattern.charAt(i);
            if (c == '\\') {
                i += 2;
            } else if (c == '[' && i + 1 < pattern.length() && pattern.charAt(i + 1) == ':') {
                int end = pattern.indexOf(":]", i + 2);
                i = end < 0 ? i + 1 : end + 2;
            } else if (c == ']') {
                return i + 1;
            } else {
                i++;
            }
        }
        return pattern.length();
    }

    private static IllegalArgumentException unsupported(int at, String message) {
        return new IllegalArgumentException("original_pattern 정규식 오류: " + message + " (위치 " + at + ")");
    }
}
