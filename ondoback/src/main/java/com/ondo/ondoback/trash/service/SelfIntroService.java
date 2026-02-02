package com.ondo.ondoback.trash.service;


import com.ondo.ondoback._global.ApiResponse;
import com.ondo.ondoback.trash.domain.enums.TemplateStatus;
import com.ondo.ondoback.trash.dto.request.CreateSubmissionRequest;
import com.ondo.ondoback.trash.dto.request.CreateTemplateRequest;
import com.ondo.ondoback.trash.dto.request.SaveAnswersRequest;
import com.ondo.ondoback.trash.dto.request.SaveFieldsRequest;
import com.ondo.ondoback.trash.dto.response.SelfIntroTemplateResponse;
import com.ondo.ondoback.trash.dto.response.SelfIntroTemplateSummaryResponse;
import com.ondo.ondoback.trash.dto.response.SubmissionResponse;
import org.springframework.data.domain.Page;

public interface SelfIntroService {

    SelfIntroTemplateResponse getActiveTemplate(Long classroomId, Integer year);

    SelfIntroTemplateResponse createDraftTemplate(Long teacherId, Long classroomId, CreateTemplateRequest req);

    SelfIntroTemplateResponse cloneToDraft(Long teacherId, Long templateId);

    SelfIntroTemplateResponse saveFields(Long teacherId, Long templateId, SaveFieldsRequest req);

    void publish(Long teacherId, Long templateId);

    SelfIntroTemplateResponse getMyActiveTemplate(Long studentId, Integer year);

    SubmissionResponse createSubmission(Long studentId, CreateSubmissionRequest req);

    void saveAnswers(Long studentId, Long submissionId, SaveAnswersRequest req);

    void submit(Long studentId, Long submissionId);

    ApiResponse<Page<SelfIntroTemplateSummaryResponse>> listTemplates(
            Long teacherId,
            Long classroomId,
            Integer year,
            TemplateStatus status,
            String keyword,
            int page,
            int size
    );

    ApiResponse<SelfIntroTemplateResponse> getTemplateDetail(
            Long teacherId,
            Long templateId
    );
}

