-- Correction dataset expressions and regular expressions up to 2,000 characters (was 500): customer base datasets
-- group many words in one pattern (2026-10-23 user decision). Still bounded, so a stray huge cell is refused.
ALTER TABLE dataset_rules
    MODIFY original_expr       VARCHAR(2000) NULL,
    MODIFY recommended_expr    VARCHAR(2000) NULL,
    MODIFY original_pattern    VARCHAR(2000) NULL,
    MODIFY recommended_pattern VARCHAR(2000) NULL;
