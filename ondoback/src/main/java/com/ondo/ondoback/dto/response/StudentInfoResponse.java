package com.ondo.ondoback.dto.response;

import com.ondo.ondoback.domain.Member;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StudentInfoResponse {
    private Long id;
    private String name;
    private String email;

    public static StudentInfoResponse from(Member m) {
        return StudentInfoResponse.builder()
                .id(m.getId())
                .name(m.getUsername())
                .email(m.getEmail())
                .build();
    }
}
