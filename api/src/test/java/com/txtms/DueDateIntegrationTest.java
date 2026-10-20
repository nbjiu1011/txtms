package com.txtms;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.junit.jupiter.api.Test;

import com.txtms.global.common.Kst;
import com.txtms.support.IntegrationTestBase;

import tools.jackson.databind.JsonNode;

/** QA_002: hope and confirmed due dates are today (KST) or later. */
class DueDateIntegrationTest extends IntegrationTestBase {

    private LocalDate today() {
        return Kst.dateOf(clock.instant());
    }

    private long rowVersion(Login login, String id) throws Exception {
        return getJson(login, "/api/requests/" + id).path("rowVersion").asLong();
    }

    private String draft(Login req, long projectId, LocalDate hope) throws Exception {
        String id = expect(201, req, post("/api/requests"), Map.of("projectId", projectId, "type", "SMS"))
                .path("id").asString();
        expect(200, req, patch("/api/requests/" + id), Map.of("title", "적립 안내", "hopeDueDate", hope.toString(),
                "purpose", "안내", "target", "전체 회원", "background", "정기 발송"));
        expect(200, req, put("/api/requests/" + id + "/contents/C1"), Map.of("payload", Map.of("sender", "1588-0000",
                "body", "포인트가 적립되었습니다", "customerCenter", false, "optOut", false)));
        return id;
    }

    private static List<String> strings(JsonNode array) {
        List<String> out = new ArrayList<>();
        array.forEach(n -> out.add(n.asString()));
        return out;
    }

    @Test
    void hopeDueDateIsTodayOrLater() throws Exception {
        Tenant t = newTenant();
        Login req = login(t.requester());
        String id = draft(req, t.projectId(), today());

        JsonNode refused = expect(400, req, patch("/api/requests/" + id), Map.of("hopeDueDate",
                today().minusDays(1).toString()));
        assertThat(refused.path("fieldErrors").get(0).path("field").asString()).isEqualTo("hopeDueDate");
        assertThat(refused.path("fieldErrors").get(0).path("message").asString())
                .isEqualTo("희망 납기는 오늘이나 그 이후 날짜로 지정하세요");
        assertThat(getJson(req, "/api/requests/" + id).path("hopeDueDate").asString()).isEqualTo(today().toString());

        // a draft whose hope due date has passed still saves other fields, but cannot be submitted
        jdbc.update("UPDATE requests SET hope_due_date = ? WHERE id = ?", today().minusDays(3), id);
        expect(200, req, patch("/api/requests/" + id), Map.of("purpose", "안내 변경"));
        JsonNode failed = expect(400, req, post("/api/requests/" + id + "/submit"),
                Map.of("rowVersion", rowVersion(req, id)));
        assertThat(strings(failed.path("details"))).contains("요청 정보: 희망 납기(지난 날짜)");
        expect(200, req, patch("/api/requests/" + id), Map.of("hopeDueDate", today().plusDays(7).toString()));
        expect(200, req, post("/api/requests/" + id + "/submit"), Map.of("rowVersion", rowVersion(req, id)));
    }

    @Test
    void confirmedDueDateIsTodayOrLater() throws Exception {
        Tenant t = newTenant();
        Login req = login(t.requester());
        Login lead = login(t.lead());
        long reviewer = userId(t.reviewer());
        String id = draft(req, t.projectId(), today().plusDays(5));
        expect(200, req, post("/api/requests/" + id + "/submit"), Map.of("rowVersion", rowVersion(req, id)));

        Map<String, Object> assign = new LinkedHashMap<>();
        assign.put("reviewerIds", List.of(reviewer));
        assign.put("dueDate", today().minusDays(1).toString());
        assign.put("rowVersion", rowVersion(lead, id));
        assertThat(expect(400, lead, post("/api/requests/" + id + "/assignment"), assign).path("fieldErrors").get(0)
                .path("message").asString()).isEqualTo("확정 납기는 오늘이나 그 이후 날짜로 지정하세요");
        assign.put("dueDate", today().toString());
        assign.put("reason", "앞당김");
        expect(200, lead, post("/api/requests/" + id + "/assignment"), assign);

        String schedule = "/api/requests/" + id + "/schedule";
        assertThat(expect(400, lead, patch(schedule), Map.of("dueDate", today().minusDays(2).toString(), "reason",
                "앞당김", "rowVersion", rowVersion(lead, id))).path("fieldErrors").get(0).path("message").asString())
                .isEqualTo("확정 납기는 오늘이나 그 이후 날짜로 지정하세요");
        // an overdue request keeps its due date when only the urgency changes
        jdbc.update("UPDATE requests SET due_date = ? WHERE id = ?", today().minusDays(2), id);
        JsonNode urgent = expect(200, lead, patch(schedule), Map.of("dueDate", today().minusDays(2).toString(),
                "urgency", "URGENT", "reason", "긴급", "rowVersion", rowVersion(lead, id)));
        assertThat(urgent.path("urgency").asString()).isEqualTo("URGENT");
        assertThat(getJson(lead, "/api/requests/" + id).path("dueDate").asString())
                .isEqualTo(today().minusDays(2).toString());
        expect(200, lead, get("/api/requests/" + id), null);
    }

    @Test
    void assigningOffTheRequestedScheduleNeedsAReason() throws Exception {
        Tenant t = newTenant();
        Login req = login(t.requester());
        Login lead = login(t.lead());
        long reviewer = userId(t.reviewer());
        LocalDate hope = today().plusDays(5);

        // a different confirmed due date or urgency needs 변경 사유 (QA_006)
        String id = draft(req, t.projectId(), hope);
        expect(200, req, post("/api/requests/" + id + "/submit"), Map.of("rowVersion", rowVersion(req, id)));
        Map<String, Object> assign = new LinkedHashMap<>();
        assign.put("reviewerIds", List.of(reviewer));
        assign.put("dueDate", hope.plusDays(3).toString());
        assign.put("rowVersion", rowVersion(lead, id));
        JsonNode refused = expect(400, lead, post("/api/requests/" + id + "/assignment"), assign);
        assertThat(refused.path("fieldErrors").get(0).path("field").asString()).isEqualTo("reason");
        assertThat(refused.path("fieldErrors").get(0).path("message").asString()).isEqualTo("변경 사유을(를) 입력하세요");
        assign.put("dueDate", hope.toString());
        assign.put("urgency", "URGENT");
        expect(400, lead, post("/api/requests/" + id + "/assignment"), assign);
        assign.put("dueDate", hope.plusDays(3).toString());
        assign.put("reason", "검수 물량이 많아 3일 연장");
        expect(200, lead, post("/api/requests/" + id + "/assignment"), assign);
        String change = jdbc.queryForObject("SELECT detail FROM request_history WHERE request_id = ? AND action = '납기 변경'",
                String.class, id);
        assertThat(change).contains("긴급도 보통 → 긴급").endsWith("\n사유: 검수 물량이 많아 3일 연장");

        // keeping the requester's date and urgency needs none
        String same = draft(req, t.projectId(), hope);
        expect(200, req, post("/api/requests/" + same + "/submit"), Map.of("rowVersion", rowVersion(req, same)));
        expect(200, lead, post("/api/requests/" + same + "/assignment"), Map.of("reviewerIds", List.of(reviewer),
                "dueDate", hope.toString(), "rowVersion", rowVersion(lead, same)));
    }
}
