package com.txtms.domain.customer.service;

import java.time.Clock;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.Optional;
import java.util.regex.Pattern;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.txtms.domain.customer.dto.CustomerResponse;
import com.txtms.domain.customer.dto.CustomerSettingsBody;
import com.txtms.domain.customer.entity.Customer;
import com.txtms.domain.customer.entity.NotifyChannel;
import com.txtms.domain.customer.service.CustomerAdminAccess.Admin;
import com.txtms.domain.mail.OutboxMasking;
import com.txtms.domain.mail.OutboxService;
import com.txtms.domain.mail.OutboxService.OutboxMail;
import com.txtms.global.audit.AuditLogService;
import com.txtms.global.common.PageQuery;
import com.txtms.global.config.AppProperties;
import com.txtms.global.common.PageResponse;
import com.txtms.global.exception.BusinessException;
import com.txtms.global.security.AuthUser;

/**
 * Customer settings, outbox and audit log of the customer admin (contract §11). Domain and approval are read-only;
 * a settings change is audited as {@code 고객사 설정 변경} with the before and after values. The settings include the SMS
 * notice numbers ({@code 고객센터 {번호}}, {@code 무료 수신거부 {번호}}) used by the channel specification checks.
 */
@Service
@Transactional
public class CustomerSettingsService {

    static final int NAME_MAX = 100;
    static final int DUE_SOON_MIN = 1;
    static final int DUE_SOON_MAX = 14;
    /** SMS notice numbers: digits with optional hyphens, e.g. 1588-0000, 080-000-0000, 02-123-4567. */
    static final Pattern PHONE_NUMBER = Pattern.compile("^\\d{2,4}(-?\\d{3,4}){1,2}$");
    static final String CUSTOMER_CENTER_FORMAT = "고객센터 번호 형식을 확인하세요 (예: 1588-0000)";
    static final String OPT_OUT_FORMAT = "수신거부 번호 형식을 확인하세요 (예: 080-000-0000)";

    private final CustomerAdminAccess adminAccess;
    private final CustomerService customers;
    private final OutboxService outbox;
    private final AuditLogService audit;
    private final Clock clock;
    private final AppProperties properties;

    public CustomerSettingsService(CustomerAdminAccess adminAccess, CustomerService customers, OutboxService outbox,
            AuditLogService audit, Clock clock, AppProperties properties) {
        this.adminAccess = adminAccess;
        this.customers = customers;
        this.outbox = outbox;
        this.audit = audit;
        this.clock = clock;
        this.properties = properties;
    }

    public CustomerResponse updateSettings(AuthUser auth, long customerId, CustomerSettingsBody body) {
        Admin admin = adminAccess.require(auth, customerId);
        Customer customer = customers.require(admin.customerId());
        CustomerSettingsBody b = body == null ? CustomerSettingsBody.empty() : body;
        String name = customer.getName();
        if (b.name() != null) {
            name = b.name().trim();
            if (name.isEmpty()) {
                throw BusinessException.validation("name", "고객사 이름을(를) 입력하세요");
            }
            if (name.length() > NAME_MAX) {
                throw BusinessException.validation("name", "고객사 이름은 최대 100자입니다");
            }
        }
        NotifyChannel channel = b.notifyChannel() != null ? b.notifyChannel() : customer.getNotifyChannel();
        int dueSoonDays = customer.getDueSoonDays();
        if (b.dueSoonDays() != null) {
            dueSoonDays = b.dueSoonDays();
            if (dueSoonDays < DUE_SOON_MIN || dueSoonDays > DUE_SOON_MAX) {
                throw BusinessException.validation("dueSoonDays", "납기 임박 기준은 1~14일입니다");
            }
        }
        String customerCenter = number(b.customerCenterNumber(), customer.getCustomerCenterNumber(),
                "customerCenterNumber", CUSTOMER_CENTER_FORMAT);
        String optOut = number(b.optOutNumber(), customer.getOptOutNumber(), "optOutNumber", OPT_OUT_FORMAT);
        List<String> changes = new ArrayList<>();
        if (!name.equals(customer.getName())) {
            changes.add("이름 " + customer.getName() + " → " + name);
        }
        if (channel != customer.getNotifyChannel()) {
            changes.add("업무 알림 채널 " + label(customer.getNotifyChannel()) + " → " + label(channel));
        }
        if (dueSoonDays != customer.getDueSoonDays()) {
            changes.add("납기 임박 기준 " + customer.getDueSoonDays() + "일 → " + dueSoonDays + "일");
        }
        if (!Objects.equals(customerCenter, customer.getCustomerCenterNumber())) {
            changes.add("고객센터 번호 " + orNone(customer.getCustomerCenterNumber()) + " → " + orNone(customerCenter));
        }
        if (!Objects.equals(optOut, customer.getOptOutNumber())) {
            changes.add("수신거부 번호 " + orNone(customer.getOptOutNumber()) + " → " + orNone(optOut));
        }
        if (!changes.isEmpty()) {
            customer.updateSettings(name, channel, dueSoonDays, customerCenter, optOut, clock.instant());
            audit.record(admin.userId(), admin.customerId(), "고객사 설정 변경", name, String.join(" / ", changes));
        }
        return CustomerResponse.of(customer);
    }

    /**
     * The customer's outbox. Invitation and reset links are masked (an admin could otherwise take over the
     * recipient's account) except in demo mode for a sample customer, where the demo invitation flow needs them.
     */
    @Transactional(readOnly = true)
    public PageResponse<OutboxMail> outbox(AuthUser auth, long customerId, PageQuery page) {
        Admin admin = adminAccess.require(auth, customerId);
        boolean reveal = OutboxMasking.revealForCustomerAdmin(properties.demo().enabled(),
                admin.customer().isSample());
        return outbox.ofCustomer(admin.customerId(), page, reveal);
    }

    @Transactional(readOnly = true)
    public PageResponse<AuditLogService.Entry> auditLogs(AuthUser auth, long customerId, PageQuery page) {
        Admin admin = adminAccess.require(auth, customerId);
        return audit.ofCustomer(admin.customerId(), page);
    }

    /**
     * An SMS notice number of the settings body: omitted (null) keeps the current value, an explicit null or a blank
     * string clears it, otherwise the trimmed input must match {@link #PHONE_NUMBER} and is stored as entered.
     */
    static String number(Optional<String> input, String current, String field, String formatMessage) {
        if (input == null) {
            return current;
        }
        String value = input.map(String::trim).orElse("");
        if (value.isEmpty()) {
            return null;
        }
        if (!PHONE_NUMBER.matcher(value).matches()) {
            throw BusinessException.validation(field, formatMessage);
        }
        return value;
    }

    private static String orNone(String value) {
        return value == null ? "없음" : value;
    }

    static String label(NotifyChannel channel) {
        return channel == NotifyChannel.IN_APP_EMAIL ? "제품 내 알림 + 이메일" : "제품 내 알림";
    }
}
