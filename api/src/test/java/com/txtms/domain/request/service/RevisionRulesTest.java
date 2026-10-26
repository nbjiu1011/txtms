package com.txtms.domain.request.service;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

import com.txtms.domain.request.entity.RequestStatus;

/** The approver's revision request: when the request shows it, and its notification text. */
class RevisionRulesTest {

    @Test
    void shownWhileTheNextRoundIsUnderReview() {
        assertThat(RequestAssembler.answersRevision(RequestStatus.IN_REVIEW, 2, 1)).isTrue();
        assertThat(RequestAssembler.answersRevision(RequestStatus.CONFIRMING, 2, 1)).isTrue();
    }

    @Test
    void historyOnlyFromTheNextCompletionOn() {
        assertThat(RequestAssembler.answersRevision(RequestStatus.APPROVAL_WAITING, 2, 1)).isFalse();
        assertThat(RequestAssembler.answersRevision(RequestStatus.APPROVED, 2, 1)).isFalse();
        assertThat(RequestAssembler.answersRevision(RequestStatus.DRAFT, 2, 1)).isFalse();
        // a later round (sent back again, or resubmitted) no longer answers this one
        assertThat(RequestAssembler.answersRevision(RequestStatus.IN_REVIEW, 3, 1)).isFalse();
        assertThat(RequestAssembler.answersRevision(RequestStatus.IN_REVIEW, 1, 1)).isFalse();
    }

    @Test
    void noticeCarriesReasonLocationAndExpectation() {
        assertThat(ReviewTexts.revisionNotice("10월 안내", "맞춤법 오류", "C1", "첫 문장", "띄어쓰기 수정"))
                .isEqualTo("10월 안내 수정 요청: 맞춤법 오류 · 위치: C1 첫 문장 · 기대 내용: 띄어쓰기 수정");
        assertThat(ReviewTexts.revisionNotice("10월 안내", "오타", "C2", null, "수정"))
                .isEqualTo("10월 안내 수정 요청: 오타 · 위치: C2 · 기대 내용: 수정");
    }

    @Test
    void noticeExcerptsLongTexts() {
        String text = ReviewTexts.revisionNotice("t", "가".repeat(150), "C1", "나".repeat(80), "다".repeat(150));
        assertThat(text).isEqualTo("t 수정 요청: " + "가".repeat(100) + "… · 위치: C1 " + "나".repeat(50) + "… · 기대 내용: "
                + "다".repeat(100) + "…");
    }
}
