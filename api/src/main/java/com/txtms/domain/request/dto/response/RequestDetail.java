package com.txtms.domain.request.dto.response;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Set;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonUnwrapped;
import com.txtms.domain.request.policy.RequestAction;

/**
 * Contract RequestDetail (§3.2) = RequestSummary fields + the fields below. The summary's {@code contents}
 * ({@code key, title}) is replaced by the full Content list of the detail.
 */
public record RequestDetail(
        @JsonUnwrapped @JsonIgnoreProperties("contents") RequestSummary summary,
        String purpose,
        String target,
        String background,
        Recall recall,
        /** The approver's revision request the current round answers (§29); null otherwise. */
        Revision revision,
        Parent parent,
        List<ContentResponse> contents,
        List<OpinionResponse> opinions,
        List<AskResponse> asks,
        List<Long> eligibleApproverIds,
        List<CoReviewer> coReviewers,
        int historyCount,
        Map<String, Instant> stageTimes,
        BundleResponse bundle,
        Set<RequestAction> allowedActions,
        long rowVersion,
        int nextSubmitRound,
        /** Project variables revision (§14.4) — compared with CorrectionResult.variablesRevision. */
        int variablesRevision) {

    public record Recall(Long requestedBy, Instant requestedAt, String reason) {
    }

    public record Revision(Long requestedBy, Instant requestedAt, int round, String reason, String contentKey,
            String contentTitle, String location, String expectation) {
    }

    public record Parent(String requestId, String contentKey) {
    }

    /** Co-review result of one reviewer (current, or previous with opinions). */
    public record CoReviewer(long userId, boolean current, boolean primary, int opinionCount,
            List<RoundCount> rounds) {
    }

    public record RoundCount(int round, int count) {
    }
}
