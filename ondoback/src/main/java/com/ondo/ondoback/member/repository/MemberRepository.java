package com.ondo.ondoback.member.repository;

import com.ondo.ondoback.member.domain.Member;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface MemberRepository extends JpaRepository<Member, Long> {
    Optional<Member> findByEmail(String email);

    List<Member> findByIdIn(List<Long> studentIds);

    List<Member> findByUsernameContainingIgnoreCase(String username);

    Optional<Member> findByUsername(String username);

    Optional<Member> findByAccountId(String accountId);
}

