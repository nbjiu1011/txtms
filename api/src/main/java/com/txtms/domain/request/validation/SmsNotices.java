package com.txtms.domain.request.validation;

import com.txtms.domain.customer.entity.Customer;

/**
 * The SMS notice numbers of the request's customer (customer settings). A notice line is part of the SMS text only
 * when its flag is set on the content and the customer has the number; a set flag without a number is a warning.
 */
public record SmsNotices(String customerCenterNumber, String optOutNumber) {

    /** No numbers set: flagged notice lines are left out and warned about. */
    public static final SmsNotices NONE = new SmsNotices(null, null);

    public static SmsNotices of(Customer customer) {
        return new SmsNotices(customer.getCustomerCenterNumber(), customer.getOptOutNumber());
    }

    public SmsNotices {
        customerCenterNumber = blankToNull(customerCenterNumber);
        optOutNumber = blankToNull(optOutNumber);
    }

    /** {@code 고객센터 {번호}}, or null when the number is not set. */
    public String customerCenterLine() {
        return customerCenterNumber == null ? null : "고객센터 " + customerCenterNumber;
    }

    /** {@code 무료 수신거부 {번호}}, or null when the number is not set. */
    public String optOutLine() {
        return optOutNumber == null ? null : "무료 수신거부 " + optOutNumber;
    }

    private static String blankToNull(String s) {
        return s == null || s.isBlank() ? null : s.trim();
    }
}
