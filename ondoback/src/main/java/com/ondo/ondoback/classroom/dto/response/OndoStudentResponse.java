package com.ondo.ondoback.classroom.dto.response;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@AllArgsConstructor
@NoArgsConstructor
public class OndoStudentResponse {

    private Long studentId;
    private int studentNumber;
    private String studentName;
    private String profileImageUrl;

    private Double ondo;
    private Double recentOndo;
    private String aiAnalysis; // 가장 최근의 diary의 aiAnalysis

}
