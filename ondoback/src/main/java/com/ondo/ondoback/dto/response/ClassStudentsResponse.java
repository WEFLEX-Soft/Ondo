package com.ondo.ondoback.dto.response;

import com.ondo.ondoback.domain.Member;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@AllArgsConstructor
@NoArgsConstructor
public class ClassStudentsResponse {
    private Long id;
    private String name;
    private String email;

    public static ClassStudentsResponse from(Member m) {
        return new ClassStudentsResponse(m.getId(), m.getUsername(), m.getEmail());
    }
}
