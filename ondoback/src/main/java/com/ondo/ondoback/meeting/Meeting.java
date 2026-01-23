package com.ondo.ondoback.meeting;

import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Inheritance(strategy = InheritanceType.JOINED)
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Meeting {

    @Id
    @GeneratedValue
    private Long id;
    private String memo;

    //메타데이터
    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createdAt; // 생성시간 (db에서 자동생성)
    private String s3Key; // s3에서 파일 찾기 위한 이름
    private String originalFileName; // 프런트에서 만든 이름

    public static Meeting create(String memo, String originalFileName, String s3key) {
        Meeting m = new Meeting();
        m.memo = memo;
        m.originalFileName = originalFileName;
        m.s3Key = s3key;
        return m;
    }
}
