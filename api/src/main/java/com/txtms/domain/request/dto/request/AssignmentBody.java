package com.txtms.domain.request.dto.request;

import java.time.LocalDate;
import java.util.List;

import com.txtms.domain.request.entity.Urgency;

/**
 * First assignment. {@code primaryReviewerId} may be omitted when one reviewer is chosen; {@code urgency} null keeps
 * the current value. {@code reason} is required when the confirmed due date differs from the requester's hope due date
 * or the urgency changes (QA_006), like a later 납기·긴급도 변경.
 */
public record AssignmentBody(List<Long> reviewerIds, Long primaryReviewerId, LocalDate dueDate, Urgency urgency,
        Long rowVersion, String reason) {
}
