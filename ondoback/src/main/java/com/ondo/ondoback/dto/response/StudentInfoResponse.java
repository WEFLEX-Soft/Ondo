package com.ondo.ondoback.dto.response;

import com.ondo.ondoback.domain.Diary;
import com.ondo.ondoback.domain.Member;
import com.ondo.ondoback.domain.ObservationLog;
import com.ondo.ondoback.domain.Student;
import com.ondo.ondoback.domain.enums.Gender;
import jakarta.persistence.Column;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDate;


// TODO : 엔티티 분리 필요 DiaryResponse, OLogResponse
@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StudentInfoResponse {
    //member쪽
    private Long id;
    private String email;

    //student쪽
    private Integer studentNumber;
    private String name;
    private LocalDate birthDate;
    private Gender gender;
    private String memo;


    public static StudentInfoResponse from(Member m, Student s) {
        return StudentInfoResponse.builder()
                .id(m.getId())
                .email(m.getEmail())
                .studentNumber(s.getStudentNumber())
                .name(s.getName())
                .birthDate(s.getBirthDate())
                .gender(s.getGender())
                .memo(s.getMemo())
                .build();
    }
}
