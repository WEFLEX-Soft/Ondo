package com.ondo.ondoback.ocr.service;

import com.ondo.ondoback.ocr.dto.DiaryDraftResponse;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

public interface DiaryDraftService {

    /**
     * 초안 생성: OCR -> LLM -> DiaryDraft 저장
     */
    DiaryDraftResponse createDraft(Long studentId, MultipartFile image);

    /**
     * Diary 확정 저장: DiaryDraft -> Diary
     * @return 생성된 Diary ID
     */
    Long saveDiaryFromDraft(Long draftId, String finalContent);

    /**
     * 학생의 미완료 Draft 조회
     */
    DiaryDraftResponse getPendingDraft(Long studentId);

    /**
     * 학급 전체 미완료 Draft 목록 조회
     */
    List<DiaryDraftResponse> getPendingDraftsByClassroom(Long classroomId);
}
