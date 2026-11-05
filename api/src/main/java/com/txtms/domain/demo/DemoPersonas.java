package com.txtms.domain.demo;

import java.util.List;

/**
 * Demo accounts offered on the login screen, in display order; accounts that do not exist (or are not demo accounts
 * of a sample customer) are left out. The dev server's test-period accounts of the sample customer "TX 테스트" come
 * first; the seeded 한빛카드·도담생명 accounts follow for a freshly seeded database. The real operator account is
 * not listed, so it cannot be entered without its password.
 */
public final class DemoPersonas {

    public record Persona(String email, String roleLabel, String description) {
    }

    public static final List<Persona> LOGIN_SCREEN = List.of(
            new Persona("test.requester@txtms.test", "요청자", "TX 테스트, 요청 작성·검수 요청"),
            new Persona("test.reviewer@txtms.test", "검수자", "TX 테스트, 배정된 요청 검수"),
            new Persona("test.lead@txtms.test", "검수자 + 대표 검수자", "TX 테스트, 검수자 배정"),
            new Persona("test.approver@txtms.test", "승인자", "TX 테스트, 승인 단계 사용"),
            new Persona("test.admin@txtms.test", "고객사 관리자", "TX 테스트, 프로젝트·사용자·공지"),
            new Persona("test.operator@txtms.test", "솔루션 운영 담당자", "고객사 등록, 초기 설정, 교정 기준"),
            new Persona("seoyeon.kim@hanbitcard.co.kr", "요청자", "한빛카드, 카드 혜택 알림"),
            new Persona("jihoon.park@hanbitcard.co.kr", "검수자 (회수 처리 주담당)", "한빛카드"),
            new Persona("dohyun.lee@hanbitcard.co.kr", "검수자 + 대표 검수자", "한빛카드, 배정과 실적"),
            new Persona("gaeul.han@hanbitcard.co.kr", "검수자 (편집 잠금 보유)", "한빛카드"),
            new Persona("mina.choi@hanbitcard.co.kr", "승인자", "한빛카드, 승인 단계 사용"),
            new Persona("minho.kang@hanbitcard.co.kr", "고객사 관리자", "한빛카드, 프로젝트·사용자·공지"),
            new Persona("jia.moon@dodamlife.com", "요청자", "도담생명, 승인 단계 미사용"),
            new Persona("taeo.yoon@dodamlife.com", "검수자 + 대표 검수자", "도담생명"));

    private DemoPersonas() {
    }
}
