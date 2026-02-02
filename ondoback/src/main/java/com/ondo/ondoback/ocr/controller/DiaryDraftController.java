package com.ondo.ondoback.ocr.controller;

import com.ondo.ondoback.ocr.dto.DiaryDraftResponse;
import com.ondo.ondoback.ocr.service.DiaryDraftService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/ocr/diaries")
public class DiaryDraftController {

    private final DiaryDraftService diaryDraftService;

    /**
     * 초안 생성: 학생 선택 + 이미지 업로드 -> OCR -> LLM -> DiaryDraft 저장
     *
     * @param studentId 학생 ID
     * @param image     손글씨 이미지
     * @return DiaryDraftResponse (needsReview=false면 자동 저장 가능)
     */
    @PostMapping(value = "/drafts", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<DiaryDraftResponse> createDraft(
            @RequestParam("studentId") Long studentId,
            @RequestPart("image") MultipartFile image
    ) {
        DiaryDraftResponse response = diaryDraftService.createDraft(studentId, image);
        return ResponseEntity.ok(response);
    }

    /**
     * Diary 확정 저장: DiaryDraft -> Diary
     * <p>
     * - needsReview=false: finalContent 없이 호출 가능 (자동 저장)
     * - needsReview=true: finalContent 필수 (교사 수정 후 저장)
     *
     * @param draftId      초안 ID
     * @param finalContent 교사 수정 내용 (선택)
     * @return 생성된 Diary ID
     */
    @PostMapping
    public ResponseEntity<Long> saveDiary(
            @RequestParam Long draftId,
            @RequestParam(required = false) String finalContent
    ) {
        Long diaryId = diaryDraftService.saveDiaryFromDraft(draftId, finalContent);
        return ResponseEntity.ok(diaryId);
    }
}
