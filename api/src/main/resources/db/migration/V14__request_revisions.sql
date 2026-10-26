-- Approver revision requests (수정 요청) kept as fields, so the request screen can show the reason, the content and
-- location and the expectation to the requester and the reviewers of the next round. Until now they existed only as
-- one history sentence ("사유: …\n위치: C1 …\n기대 내용: …").
CREATE TABLE request_revisions (
    id           BIGINT      NOT NULL AUTO_INCREMENT,
    request_id   VARCHAR(20) NOT NULL,
    round        INT         NOT NULL,
    requested_by BIGINT      NULL,
    requested_at DATETIME(6) NOT NULL,
    reason       TEXT        NOT NULL,
    content_key  VARCHAR(10) NOT NULL,
    location     TEXT        NULL,
    expectation  TEXT        NOT NULL,
    PRIMARY KEY (id),
    KEY idx_request_revisions_request (request_id, requested_at),
    CONSTRAINT fk_request_revisions_request FOREIGN KEY (request_id) REFERENCES requests (id)
);

-- Earlier revision requests, read back from the history sentence the server wrote. A sentence that does not have
-- that exact shape (a content key such as C1 after "위치: ") is left out.
INSERT INTO request_revisions (request_id, round, requested_by, requested_at, reason, content_key, location, expectation)
SELECT request_id, round, actor_id, at,
       SUBSTRING(detail, 5, p1 - 5),
       SUBSTRING_INDEX(loc, ' ', 1),
       NULLIF(TRIM(SUBSTRING(loc, CHAR_LENGTH(SUBSTRING_INDEX(loc, ' ', 1)) + 2)), ''),
       SUBSTRING(detail, p2 + 8)
FROM (SELECT request_id, round, actor_id, at, detail, p1, p2, SUBSTRING(detail, p1 + 5, p2 - p1 - 5) AS loc
      FROM (SELECT request_id, round, actor_id, at, detail,
                   LOCATE(CONCAT(CHAR(10 USING utf8mb4), '위치: '), detail) AS p1,
                   LOCATE(CONCAT(CHAR(10 USING utf8mb4), '기대 내용: '), detail) AS p2
            FROM request_history
            WHERE action = '수정 요청' AND detail LIKE '사유: %') h
      WHERE p1 > 0 AND p2 > p1) x
WHERE SUBSTRING_INDEX(loc, ' ', 1) REGEXP '^C[0-9]+$';
