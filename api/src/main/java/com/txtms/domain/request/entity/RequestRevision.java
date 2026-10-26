package com.txtms.domain.request.entity;

import java.time.Instant;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/** An approver's revision request (수정 요청): why, where and what is expected. Immutable. */
@Entity
@Table(name = "request_revisions")
public class RequestRevision {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "request_id", nullable = false, updatable = false, length = 20)
    private String requestId;

    /** The round that was sent back (the next round reviews the revision). */
    @Column(nullable = false, updatable = false)
    private int round;

    @Column(name = "requested_by", updatable = false)
    private Long requestedBy;

    @Column(name = "requested_at", nullable = false, updatable = false)
    private Instant requestedAt;

    @Column(nullable = false, updatable = false, columnDefinition = "text")
    private String reason;

    @Column(name = "content_key", nullable = false, updatable = false, length = 10)
    private String contentKey;

    @Column(updatable = false, columnDefinition = "text")
    private String location;

    @Column(nullable = false, updatable = false, columnDefinition = "text")
    private String expectation;

    protected RequestRevision() {
    }

    public RequestRevision(String requestId, int round, Long requestedBy, Instant requestedAt, String reason,
            String contentKey, String location, String expectation) {
        this.requestId = requestId;
        this.round = round;
        this.requestedBy = requestedBy;
        this.requestedAt = requestedAt;
        this.reason = reason;
        this.contentKey = contentKey;
        this.location = location;
        this.expectation = expectation;
    }

    public Long getId() {
        return id;
    }

    public String getRequestId() {
        return requestId;
    }

    public int getRound() {
        return round;
    }

    public Long getRequestedBy() {
        return requestedBy;
    }

    public Instant getRequestedAt() {
        return requestedAt;
    }

    public String getReason() {
        return reason;
    }

    public String getContentKey() {
        return contentKey;
    }

    public String getLocation() {
        return location;
    }

    public String getExpectation() {
        return expectation;
    }
}
