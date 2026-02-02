package com.ondo.ondoback.trash.controller;

import com.ondo.ondoback._global.ApiResponse;
import com.ondo.ondoback._global.common.constant.ApiPath;
import com.ondo.ondoback.auth.dto.CustomUserDetails;
import com.ondo.ondoback.trash.domain.enums.TemplateStatus;
import com.ondo.ondoback.trash.dto.request.CreateTemplateRequest;
import com.ondo.ondoback.trash.dto.request.SaveFieldsRequest;
import com.ondo.ondoback.trash.dto.response.SelfIntroTemplateResponse;
import com.ondo.ondoback.trash.dto.response.SelfIntroTemplateSummaryResponse;
import com.ondo.ondoback.trash.service.SelfIntroService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping(ApiPath.PATH + "/teacher")
@RequiredArgsConstructor
public class TeacherController {

    private final SelfIntroService selfIntroService;

    // 현재 사용하고 있는 자기소개서 템플릿 조회
    @GetMapping("/{classroomId}/self-intro/templates/active")
    public ResponseEntity<ApiResponse<SelfIntroTemplateResponse>> getActiveTemplate(@PathVariable Long classroomId, @RequestParam Integer year) {
        return ResponseEntity.ok(ApiResponse.ok(selfIntroService.getActiveTemplate(classroomId, year)));
    }

    // 사용할 템플릿 초안 생성
    @PostMapping("/{classroomId}/self-intro/templates")
    public ResponseEntity<ApiResponse<SelfIntroTemplateResponse>> createDraftTemplate(@PathVariable Long classroomId, @RequestBody @Valid CreateTemplateRequest req, Authentication authentication) {
        CustomUserDetails customUserDetails = (CustomUserDetails) authentication.getPrincipal();
        Long teacherId = customUserDetails.getMemberId();
        return ResponseEntity.status(201).body(ApiResponse.ok(selfIntroService.createDraftTemplate(teacherId, classroomId, req)));
    }

    // 기존 템플릿 복제하여 사용
    @PostMapping("/self-intro/templates/{templateId}/clone")
    public ResponseEntity<ApiResponse<SelfIntroTemplateResponse>> cloneToDraft(@PathVariable Long templateId, Authentication authentication) {
        CustomUserDetails customUserDetails = (CustomUserDetails) authentication.getPrincipal();
        Long teacherId = customUserDetails.getMemberId();
        return ResponseEntity.status(201).body(ApiResponse.ok(selfIntroService.cloneToDraft(teacherId, templateId)));
    }

    // 템플릿 필드 수정
    @PutMapping("/self-intro/templates/{templateId}/fields")
    public ResponseEntity<ApiResponse<SelfIntroTemplateResponse>> saveFields(@PathVariable Long templateId, @RequestBody @Valid SaveFieldsRequest req, Authentication authentication) {
        CustomUserDetails customUserDetails = (CustomUserDetails) authentication.getPrincipal();
        Long teacherId = customUserDetails.getMemberId();
        return ResponseEntity.ok(ApiResponse.ok(selfIntroService.saveFields(teacherId, templateId, req)));
    }

    // 템플릿을 활성화 템플릿으로 변경
    @PostMapping("/self-intro/templates/{templateId}/publish")
    public ResponseEntity<ApiResponse<Void>> publish(@PathVariable Long templateId, Authentication authentication) {
        CustomUserDetails customUserDetails = (CustomUserDetails) authentication.getPrincipal();
        Long teacherId = customUserDetails.getMemberId();
        selfIntroService.publish(teacherId, templateId);
        return ResponseEntity.ok(ApiResponse.ok(null));
    }

    @GetMapping("/{classroomId}/self-intro/templates")
    public ResponseEntity<ApiResponse<Page<SelfIntroTemplateSummaryResponse>>> listTemplates(
            @PathVariable Long classroomId,
            @RequestParam(required = false) Integer year,
            @RequestParam(required = false) TemplateStatus status,
            @RequestParam(required = false) String keyword,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            Authentication authentication
    ) {
        Long teacherId = ((CustomUserDetails) authentication.getPrincipal()).getMemberId();
        return ResponseEntity.ok(
                selfIntroService.listTemplates(teacherId, classroomId, year, status, keyword, page, size)
        );
    }

    @GetMapping("/self-intro/templates/{templateId}")
    public ResponseEntity<ApiResponse<SelfIntroTemplateResponse>> getTemplateDetail(
            @PathVariable Long templateId,
            Authentication authentication
    ) {
        Long teacherId = ((CustomUserDetails) authentication.getPrincipal()).getMemberId();
        return ResponseEntity.ok(selfIntroService.getTemplateDetail(teacherId, templateId));
    }
}
