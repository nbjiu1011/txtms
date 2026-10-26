package com.txtms.domain.customer.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.util.Optional;

import org.junit.jupiter.api.Test;

import com.txtms.domain.customer.dto.CustomerSettingsBody;
import com.txtms.global.exception.BusinessException;

import tools.jackson.databind.json.JsonMapper;

/** SMS notice numbers of the customer settings: keep / clear / format rules and the body's omitted-vs-null keys. */
class CustomerSmsNumberRulesTest {

    private final JsonMapper json = JsonMapper.builder().build();

    private static String customerCenter(Optional<String> input, String current) {
        return CustomerSettingsService.number(input, current, "customerCenterNumber",
                CustomerSettingsService.CUSTOMER_CENTER_FORMAT);
    }

    @Test
    void omittedKeepsBlankOrNullClearsAndInputIsTrimmed() {
        assertThat(customerCenter(null, "1588-0000")).isEqualTo("1588-0000");
        assertThat(customerCenter(null, null)).isNull();
        assertThat(customerCenter(Optional.empty(), "1588-0000")).isNull();
        assertThat(customerCenter(Optional.of("  "), "1588-0000")).isNull();
        assertThat(customerCenter(Optional.of(" 02-123-4567 "), null)).isEqualTo("02-123-4567");
    }

    @Test
    void numbersAreDigitsWithOptionalHyphens() {
        for (String ok : new String[] {"1588-0000", "080-000-0000", "02-123-4567", "15880000", "0801234567",
                "010-1234-5678"}) {
            assertThat(customerCenter(Optional.of(ok), null)).isEqualTo(ok);
        }
        for (String bad : new String[] {"1", "1588", "1588 0000", "+82-2-123-4567", "1588--0000", "-1588-0000",
                "1588-0000-", "(02)123-4567", "고객센터 1588-0000", "1588-0000-0000-0000", "１５８８-００００"}) {
            assertThatThrownBy(() -> customerCenter(Optional.of(bad), null))
                    .isInstanceOfSatisfying(BusinessException.class, e -> {
                        assertThat(e.getMessage()).isEqualTo("고객센터 번호 형식을 확인하세요 (예: 1588-0000)");
                    });
        }
        assertThatThrownBy(() -> CustomerSettingsService.number(Optional.of("080"), null, "optOutNumber",
                CustomerSettingsService.OPT_OUT_FORMAT))
                .hasMessage("수신거부 번호 형식을 확인하세요 (예: 080-000-0000)");
    }

    @Test
    void bodyTellsAnOmittedKeyFromAnExplicitNull() {
        CustomerSettingsBody omitted = json.readValue("{\"name\":\"한빛카드\"}", CustomerSettingsBody.class);
        assertThat(omitted.customerCenterNumber()).isNull();
        assertThat(omitted.optOutNumber()).isNull();
        CustomerSettingsBody cleared = json.readValue("{\"customerCenterNumber\":null,\"optOutNumber\":\"\"}",
                CustomerSettingsBody.class);
        assertThat(cleared.customerCenterNumber()).isEmpty();
        assertThat(cleared.optOutNumber()).contains("");
        CustomerSettingsBody set = json.readValue("{\"customerCenterNumber\":\"1588-0000\"}",
                CustomerSettingsBody.class);
        assertThat(set.customerCenterNumber()).contains("1588-0000");
        assertThat(set.optOutNumber()).isNull();
    }
}
