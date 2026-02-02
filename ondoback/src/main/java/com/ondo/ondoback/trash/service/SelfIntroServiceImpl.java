package com.ondo.ondoback.trash.service;

import com.ondo.ondoback._global.ApiResponse;
import com.ondo.ondoback._global.exception.ForbiddenException;
import com.ondo.ondoback._global.exception.NotFoundException;
import com.ondo.ondoback.classroom.domain.Classroom;
import com.ondo.ondoback.classroom.repository.ClassroomRepository;
import com.ondo.ondoback.member.domain.Member;
import com.ondo.ondoback.member.repository.MemberRepository;
import com.ondo.ondoback.student.repository.StudentRepository;
import com.ondo.ondoback.trash.domain.SelfIntroAnswer;
import com.ondo.ondoback.trash.domain.SelfIntroField;
import com.ondo.ondoback.trash.domain.SelfIntroSubmission;
import com.ondo.ondoback.trash.domain.SelfIntroTemplate;
import com.ondo.ondoback.trash.domain.enums.TemplateStatus;
import com.ondo.ondoback.trash.dto.request.*;
import com.ondo.ondoback.trash.dto.response.SelfIntroTemplateResponse;
import com.ondo.ondoback.trash.dto.response.SelfIntroTemplateSummaryResponse;
import com.ondo.ondoback.trash.dto.response.SubmissionResponse;
import com.ondo.ondoback.trash.repository.SelfIntroAnswerRepository;
import com.ondo.ondoback.trash.repository.SelfIntroSubmissionRepository;
import com.ondo.ondoback.trash.repository.SelfIntroTemplateRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.NoSuchElementException;

@Service
@RequiredArgsConstructor
@Transactional
public class SelfIntroServiceImpl implements SelfIntroService {

    private final SelfIntroTemplateRepository templateRepository;
    private final SelfIntroSubmissionRepository submissionRepository;
    private final SelfIntroAnswerRepository answerRepository;

    private final ClassroomRepository classroomRepository;
    private final MemberRepository memberRepository;
    private final StudentRepository studentRepository;

    @Override
    @Transactional(readOnly = true)
    public SelfIntroTemplateResponse getActiveTemplate(Long classroomId, Integer year) {
        List<SelfIntroTemplate> list = templateRepository.findActiveWithFields(classroomId, year, TemplateStatus.PUBLISHED);
        if (list.isEmpty()) throw new NoSuchElementException("배포된 템플릿이 없습니다.");
        return toRes(list.get(0));
    }

    @Override
    public SelfIntroTemplateResponse createDraftTemplate(Long teacherId, Long classroomId, CreateTemplateRequest req) {
        Classroom classroom = classroomRepository.findById(classroomId)
                .orElseThrow(() -> new NoSuchElementException("반이 없습니다."));
        Member teacher = memberRepository.findById(teacherId)
                .orElseThrow(() -> new NoSuchElementException("교사가 없습니다."));

        if (!classroom.getTeacher().getId().equals(teacherId)) {
            throw new SecurityException("권한 없음");
        }

        int maxVer = templateRepository.findMaxVersion(classroomId, req.getYear());
        SelfIntroTemplate draft = SelfIntroTemplate.draft(classroom, req.getYear(), req.getName(), maxVer + 1, teacher);
        SelfIntroTemplate saved = templateRepository.save(draft);

        return toRes(saved);
    }

    @Override
    public SelfIntroTemplateResponse cloneToDraft(Long teacherId, Long templateId) {
        Member teacher = memberRepository.findById(teacherId)
                .orElseThrow(() -> new NoSuchElementException("교사가 없습니다."));

        SelfIntroTemplate base = templateRepository.findByIdWithFields(templateId)
                .orElseThrow(() -> new NoSuchElementException("원본 템플릿이 없습니다."));

        if (!base.getClassroom().getTeacher().getId().equals(teacherId)) {
            throw new SecurityException("권한 없음");
        }

        int maxVer = templateRepository.findMaxVersion(base.getClassroom().getId(), base.getSchoolYear());
        SelfIntroTemplate draft = SelfIntroTemplate.draft(base.getClassroom(), base.getSchoolYear(), base.getName(), maxVer + 1, teacher);

        List<SelfIntroField> copied = base.getFields().stream()
                .map(f -> SelfIntroField.of(
                        f.getFieldKey(),
                        f.getLabel(),
                        f.getType(),
                        f.isRequired(),
                        f.getOrderNo(),
                        f.getPlaceholder(),
                        f.getOptionsJson(),
                        f.getValidationJson()
                ))
                .toList();

        draft.replaceFields(copied);
        SelfIntroTemplate saved = templateRepository.save(draft);
        return toRes(saved);
    }

    @Override
    public SelfIntroTemplateResponse saveFields(Long teacherId, Long templateId, SaveFieldsRequest req) {
        SelfIntroTemplate template = templateRepository.findByIdWithFields(templateId)
                .orElseThrow(() -> new NoSuchElementException("템플릿이 없습니다."));

        if (!template.getClassroom().getTeacher().getId().equals(teacherId)) {
            throw new SecurityException("권한 없음");
        }
        if (!template.isDraft()) {
            throw new IllegalStateException("DRAFT 상태에서만 수정 가능합니다.");
        }

        List<SelfIntroField> newFields = req.getFields().stream()
                .map(r -> SelfIntroField.of(
                        r.getFieldKey(),
                        r.getLabel(),
                        r.getType(),
                        r.getRequired(),
                        r.getOrderNo(),
                        r.getPlaceholder(),
                        r.getOptionsJson(),
                        r.getValidationJson()
                ))
                .toList();

        template.replaceFields(newFields);
        return toRes(template);
    }

    @Override
    public void publish(Long teacherId, Long templateId) {
        SelfIntroTemplate template = templateRepository.findByIdWithFields(templateId)
                .orElseThrow(() -> new NoSuchElementException("템플릿이 없습니다."));

        if (!template.getClassroom().getTeacher().getId().equals(teacherId)) {
            throw new SecurityException("권한 없음");
        }
        if (!template.isDraft()) {
            throw new IllegalStateException("DRAFT만 배포할 수 있습니다.");
        }
        if (template.getFields().isEmpty()) {
            throw new IllegalStateException("필드가 1개 이상 필요합니다.");
        }

        classroomRepository.lockById(template.getClassroom().getId());

        List<SelfIntroTemplate> published = templateRepository.findByClassroom_IdAndSchoolYearAndStatus(
                template.getClassroom().getId(),
                template.getSchoolYear(),
                TemplateStatus.PUBLISHED
        );
        for (SelfIntroTemplate p : published) {
            p.archive();
        }

        template.publish();
    }

    @Override
    @Transactional(readOnly = true)
    public SelfIntroTemplateResponse getMyActiveTemplate(Long studentId, Integer year) {
        Long classroomId = studentRepository.findClassroomIdByMemberId(studentId)
                .orElseThrow(() -> new NoSuchElementException("학생의 반 정보가 없습니다."));

        List<SelfIntroTemplate> list = templateRepository.findActiveWithFields(classroomId, year, TemplateStatus.PUBLISHED);
        if (list.isEmpty()) throw new NoSuchElementException("배포된 템플릿이 없습니다.");
        return toRes(list.get(0));
    }

    @Override
    public SubmissionResponse createSubmission(Long studentId, CreateSubmissionRequest req) {
        Member student = memberRepository.findById(studentId)
                .orElseThrow(() -> new NoSuchElementException("학생이 없습니다."));

        SelfIntroTemplate template = templateRepository.findByIdWithFields(req.getTemplateId())
                .orElseThrow(() -> new NoSuchElementException("템플릿이 없습니다."));

        if (template.getStatus() != TemplateStatus.PUBLISHED) {
            throw new IllegalStateException("배포된 템플릿으로만 제출을 시작할 수 있습니다.");
        }

        Long myClassroomId = studentRepository.findClassroomIdByMemberId(studentId)
                .orElseThrow(() -> new NoSuchElementException("학생의 반 정보가 없습니다."));
        if (!template.getClassroom().getId().equals(myClassroomId) || !template.getSchoolYear().equals(template.getSchoolYear())) {
        }

        SelfIntroSubmission sub = SelfIntroSubmission.draft(template, student);
        SelfIntroSubmission saved = submissionRepository.save(sub);

        return new SubmissionResponse(saved.getId(), template.getId(), studentId, saved.getStatus());
    }

    @Override
    public void saveAnswers(Long studentId, Long submissionId, SaveAnswersRequest req) {
        SelfIntroSubmission sub = submissionRepository.findByIdAndStudentIdWithTemplateFields(submissionId, studentId)
                .orElseThrow(() -> new NoSuchElementException("제출본이 없거나 권한이 없습니다."));

        if (!sub.isDraft()) {
            throw new IllegalStateException("제출 완료된 문서는 수정할 수 없습니다.");
        }

        for (AnswerRequest a : req.getAnswers()) {
            SelfIntroField field = sub.getTemplate().getFields().stream()
                    .filter(f -> f.getId().equals(a.getFieldId()))
                    .findFirst()
                    .orElseThrow(() -> new IllegalArgumentException("템플릿에 없는 fieldId: " + a.getFieldId()));

            answerRepository.findBySubmission_IdAndField_Id(sub.getId(), field.getId())
                    .ifPresentOrElse(
                            exist -> exist.update(a.getValueText(), a.getValueJson(), a.getConfidence()),
                            () -> answerRepository.save(SelfIntroAnswer.of(sub, field, a.getValueText(), a.getValueJson(), a.getConfidence()))
                    );
        }
    }

    @Override
    public void submit(Long studentId, Long submissionId) {
        SelfIntroSubmission sub = submissionRepository.findByIdAndStudentIdWithTemplateFields(submissionId, studentId)
                .orElseThrow(() -> new NoSuchElementException("제출본이 없거나 권한이 없습니다."));

        if (!sub.isDraft()) {
            throw new IllegalStateException("이미 제출된 문서입니다.");
        }

        for (SelfIntroField f : sub.getTemplate().getFields()) {
            if (!f.isRequired()) continue;

            boolean hasValue = answerRepository.findBySubmission_IdAndField_Id(sub.getId(), f.getId())
                    .map(ans -> {
                        String t = ans.getValueText();
                        String j = ans.getValueJson();
                        return (t != null && !t.isBlank()) || (j != null && !j.isBlank());
                    })
                    .orElse(false);

            if (!hasValue) {
                throw new IllegalStateException("필수 항목 미작성: " + f.getLabel());
            }
        }

        sub.submitNow();
    }

    private SelfIntroTemplateResponse toRes(SelfIntroTemplate t) {
        List<SelfIntroTemplateResponse.FieldRes> fields = t.getFields().stream()
                .map(f -> new SelfIntroTemplateResponse.FieldRes(
                        f.getId(),
                        f.getFieldKey(),
                        f.getLabel(),
                        f.getType(),
                        f.isRequired(),
                        f.getOrderNo(),
                        f.getPlaceholder(),
                        f.getOptionsJson(),
                        f.getValidationJson()
                ))
                .toList();

        return new SelfIntroTemplateResponse(
                t.getId(),
                t.getClassroom().getId(),
                t.getSchoolYear(),
                t.getName(),
                t.getVersion(),
                t.getStatus(),
                fields
        );
    }

    @Override
    @Transactional(readOnly = true)
    public ApiResponse<Page<SelfIntroTemplateSummaryResponse>> listTemplates(
            Long teacherId,
            Long classroomId,
            Integer year,
            TemplateStatus status,
            String keyword,
            int page,
            int size
    ) {
        // 권한: 교사 본인 반인지
        if (!classroomRepository.existsByIdAndTeacher_Id(classroomId, teacherId)) {
            throw new NotFoundException("담당 반이 없거나, 권한이 업습니다.");
        }

        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "updatedAt"));

        Page<SelfIntroTemplateSummaryResponse> result =
                templateRepository.searchTemplates(classroomId, year, status, keyword, pageable)
                        .map(SelfIntroTemplateSummaryResponse::from);

        return ApiResponse.ok(result);
    }

    @Override
    @Transactional(readOnly = true)
    public ApiResponse<SelfIntroTemplateResponse> getTemplateDetail(Long teacherId, Long templateId) {

        if (!templateRepository.existsByIdAndClassroomTeacherId(templateId, teacherId)) {
            throw new ForbiddenException("템플릿 접근 권한이 없습니다.");
        }

        SelfIntroTemplate t = templateRepository.findByIdFetchFields(templateId)
                .orElse(null);

        if (t == null) {
            throw new NotFoundException("템플릿을 찾을 수 없습니다.");
        }

        SelfIntroTemplateResponse res = SelfIntroTemplateResponse.from(t);

        return ApiResponse.ok(res);
    }

}
