package com.txtms.domain.customer.dto;

import java.util.Optional;

import com.txtms.domain.customer.entity.NotifyChannel;

/**
 * Customer settings edit (customer admin). Omitted keys keep the current value. The SMS notice numbers distinguish
 * an omitted key ({@code null}: keep) from an explicit JSON {@code null} ({@link Optional#empty()}: clear); a blank
 * string also clears. Jackson calls a setter only for keys present in the body (a JSON null included), which is how
 * the two cases are told apart — a record component would read an omitted key as {@code Optional.empty()}.
 */
public final class CustomerSettingsBody {

    private String name;
    private NotifyChannel notifyChannel;
    private Integer dueSoonDays;
    private Optional<String> customerCenterNumber;
    private Optional<String> optOutNumber;

    /** The only constructor, so Jackson binds through the setters (a properties constructor would fill omitted keys). */
    public CustomerSettingsBody() {
    }

    public static CustomerSettingsBody empty() {
        return new CustomerSettingsBody();
    }

    public String name() {
        return name;
    }

    public NotifyChannel notifyChannel() {
        return notifyChannel;
    }

    public Integer dueSoonDays() {
        return dueSoonDays;
    }

    /** null = key omitted (keep), empty = explicit null (clear), otherwise the raw input. */
    public Optional<String> customerCenterNumber() {
        return customerCenterNumber;
    }

    /** null = key omitted (keep), empty = explicit null (clear), otherwise the raw input. */
    public Optional<String> optOutNumber() {
        return optOutNumber;
    }

    public void setName(String name) {
        this.name = name;
    }

    public void setNotifyChannel(NotifyChannel notifyChannel) {
        this.notifyChannel = notifyChannel;
    }

    public void setDueSoonDays(Integer dueSoonDays) {
        this.dueSoonDays = dueSoonDays;
    }

    public void setCustomerCenterNumber(String customerCenterNumber) {
        this.customerCenterNumber = Optional.ofNullable(customerCenterNumber);
    }

    public void setOptOutNumber(String optOutNumber) {
        this.optOutNumber = Optional.ofNullable(optOutNumber);
    }
}
