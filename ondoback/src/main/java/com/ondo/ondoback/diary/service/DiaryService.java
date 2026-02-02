package com.ondo.ondoback.diary.service;

import com.ondo.ondoback.diary.dto.request.CreateDiaryRequest;
import com.ondo.ondoback.diary.dto.response.DiaryResponse;

import java.util.List;

public interface DiaryService {


    List<DiaryResponse> myDiaries(Long classroomId, Long myId);

    DiaryResponse writeDiary(Long classroomId, Long myId, CreateDiaryRequest req);

    List<DiaryResponse> getStudentDiaries(Long teacherId, Long studentId);
}
