-- SMS notice numbers per customer (customer settings): the "고객센터 {번호}" and "무료 수신거부 {번호}" lines of SMS
-- contents use these instead of a fixed application setting. Existing customers stay unset until an admin enters
-- their real numbers.
ALTER TABLE customers
    ADD COLUMN customer_center_number VARCHAR(20) NULL AFTER due_soon_days,
    ADD COLUMN opt_out_number         VARCHAR(20) NULL AFTER customer_center_number;
