package com.ondo.ondoback.service;

import com.ondo.ondoback.common.response.ApiResponse;
import com.ondo.ondoback.domain.Classroom;
import com.ondo.ondoback.domain.Diary;
import com.ondo.ondoback.domain.Member;
import com.ondo.ondoback.domain.Student;
import com.ondo.ondoback.domain.enums.Gender;
import com.ondo.ondoback.dto.request.DiaryCreateRequest;
import com.ondo.ondoback.dto.response.DiariesResponse;
import com.ondo.ondoback.dto.response.DiaryResponse;
import com.ondo.ondoback.dto.response.StudentDetailResponse;
import com.ondo.ondoback.dto.response.StudentInfoResponse;
import com.ondo.ondoback.repository.ClassroomRepository;
import com.ondo.ondoback.repository.DiaryRepository;
import com.ondo.ondoback.repository.MemberRepository;
import com.ondo.ondoback.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;

@Slf4j
@Service
@Transactional
@RequiredArgsConstructor
public class StudentServiceImpl implements StudentService{

    private final MemberRepository memberRepository;
    private final StudentRepository studentRepository;
    private final ClassroomRepository classroomRepository;
    private final DiaryRepository diaryRepository;
    private final AiEmotionService aiEmotionService;

    @Override
    public void registerStudent(Long classId, Long memberId) {
        Member member = memberRepository.findById(memberId).orElseThrow(() -> new IllegalArgumentException("존재하지 않는 학생입니다."));
        Classroom classroom = classroomRepository.findById(classId).orElseThrow(()->new IllegalArgumentException("존재하지 않는 반입니다."));
        int nextNumber = studentRepository.countByClassroomId(classId) + 1;
        Student cm = Student.of(classroom,member,member.getUsername(), nextNumber);

        studentRepository.save(cm);
    }

    // 엑셀로 학생 등록하기
    @Override
    public void uploadExcel(MultipartFile file, Long classroomId) {
        try (Workbook workbook = new XSSFWorkbook(file.getInputStream())) {

            Classroom classroom = classroomRepository.findById(classroomId)
                    .orElseThrow(() -> new IllegalArgumentException("존재하지 않는 반"));

            Sheet sheet = workbook.getSheetAt(0);
            List<Student> students = new ArrayList<>();

            // 0행은 헤더 → 1행부터
            for (int i = 1; i <= sheet.getLastRowNum(); i++) {
                Row row = sheet.getRow(i);
                if (row == null) continue;

                String studentNo = getString(row.getCell(0));
                String name = getString(row.getCell(1));
                String gender = getString(row.getCell(2));
                String memo = getString(row.getCell(3));

                Gender gen = switch (gender.trim()) {
                    case "여", "여자", "F", "FEMALE" -> Gender.FEMALE;
                    case "남", "남자", "M", "MALE" -> Gender.MALE;
                    default -> Gender.MALE;
                };

                validate(studentNo, name, gender, i);

                students.add(Student.of(classroom,null, name, Integer.parseInt(studentNo), gen, memo));

            }

            studentRepository.saveAll(students);

        } catch (IOException e) {
            throw new RuntimeException("엑셀 처리 실패", e);
        }
    }

    @Override
    public ApiResponse<StudentInfoResponse> myInfo(Long classroomId, Long myId) {
        Member member = memberRepository.findById(myId).orElse(null);
        if (member == null) return ApiResponse.fail("유저 없음");

        Student student = studentRepository.findByIdAndClassroomId(myId, classroomId).orElse(null);
        if (student == null) return ApiResponse.fail("해당 반 소속 학생이 아닙니다");

        return ApiResponse.ok(StudentInfoResponse.from(member, student));
    }

    @Override
    public ApiResponse<DiariesResponse> myDiaries(Long classroomId, Long myId) {
        Student target = studentRepository.findStudent(myId,classroomId).orElse(null);
        if (target == null) return ApiResponse.fail("유저 없음");

        Student student = studentRepository.findStudent(myId, classroomId).orElse(null);
        if (student == null) return ApiResponse.fail("해당 반 소속 학생이 아닙니다");

        List<Diary> diaries = diaryRepository.findDiariesByStudentId(target.getId());
        return ApiResponse.ok(DiariesResponse.from(target, diaries));
    }

    @Override
    @Transactional
    public ApiResponse<DiaryResponse> writeDiary(Long classroomId, Long myId, DiaryCreateRequest req) {
        Classroom classroom = classroomRepository.findById(classroomId).orElse(null);
        if (classroom == null) return ApiResponse.fail("반이 존재하지 않습니다");

        Student me = studentRepository.findStudent(myId, classroomId).orElse(null);
        if (me == null) return ApiResponse.fail("해당 반 소속 학생이 아닙니다");

        Diary diary = Diary.of(me, classroom, req.getContent(), req.getWrittenDate(), req.getMood());
        Diary saved = diaryRepository.save(diary);

        // AI 감정분석 비동기 호출
        aiEmotionService.analyzeDiaryEmotion(saved.getId());

        return ApiResponse.ok(DiaryResponse.from(saved));
    }

    @Override
    @Transactional
    public StudentDetailResponse getStudentDetail(Long classroomId, Long studentId, Long myId) {
        Student student = studentRepository.findByIdAndClassroomIdFetchMember(studentId, classroomId)
                .orElseThrow(() -> new IllegalArgumentException("해당 반에 학생이 존재하지 않습니다."));

        return StudentDetailResponse.from(student);
    }


    private String getString(Cell cell) {
        if (cell == null) return null;
        cell.setCellType(CellType.STRING);
        return cell.getStringCellValue().trim();
    }

    private void validate(String studentNo, String name, String gender, int rowNum) {

        if (studentNo == null || studentNo.isBlank()) {
            throw new IllegalArgumentException(rowNum + "행: 번호 누락");
        }

        if (name == null || name.isBlank()) {
            throw new IllegalArgumentException(rowNum + "행: 이름 누락");
        }

        if (!("남".equals(gender) || "여".equals(gender))) {
            throw new IllegalArgumentException(rowNum + "행: 성별은 남/여만 가능");
        }
    }

}
