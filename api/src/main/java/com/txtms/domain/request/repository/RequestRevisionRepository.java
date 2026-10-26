package com.txtms.domain.request.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.txtms.domain.request.entity.RequestRevision;

public interface RequestRevisionRepository extends JpaRepository<RequestRevision, Long> {

    Optional<RequestRevision> findFirstByRequestIdOrderByRequestedAtDescIdDesc(String requestId);
}
