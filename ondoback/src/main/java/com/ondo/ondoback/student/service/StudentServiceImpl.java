package com.ondo.ondoback.student.service;

import com.ondo.ondoback._global.common.util.S3Uploader;
import com.ondo.ondoback._global.exception.BadRequestException;
import com.ondo.ondoback._global.exception.ConflictException;
import com.ondo.ondoback._global.exception.ForbiddenException;
import com.ondo.ondoback._global.exception.NotFoundException;
import com.ondo.ondoback.classroom.domain.Classroom;
import com.ondo.ondoback.classroom.repository.ClassroomRepository;
import com.ondo.ondoback.diary.domain.Diary;
import com.ondo.ondoback.diary.repository.DiaryRepository;
import com.ondo.ondoback.familyRelation.domain.FamilyRelation;
import com.ondo.ondoback.familyRelation.repository.FamilyRelationRepository;
import com.ondo.ondoback.member.domain.Member;
import com.ondo.ondoback.member.domain.MemberRole;
import com.ondo.ondoback.member.domain.MemberStatus;
import com.ondo.ondoback.member.repository.MemberRepository;
import com.ondo.ondoback.student.domain.Gender;
import com.ondo.ondoback.student.domain.Student;
import com.ondo.ondoback.student.dto.request.CreateStudentRequest;
import com.ondo.ondoback.student.dto.request.UpdateStudentRequest;
import com.ondo.ondoback.student.dto.response.CreateStudentResponse;
import com.ondo.ondoback.student.dto.response.StudentDetailResponse;
import com.ondo.ondoback.student.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.jspecify.annotations.NonNull;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Slf4j
@Service
@Transactional
@RequiredArgsConstructor
public class StudentServiceImpl implements StudentService {

    private final MemberRepository memberRepository;
    private final StudentRepository studentRepository;
    private final ClassroomRepository classroomRepository;
    private final S3Uploader s3Uploader;

    private final FamilyRelationRepository familyRelationRepository;
    private final DiaryRepository diaryRepository;

    @Override
    public CreateStudentResponse registerStudent(CreateStudentRequest request, Long myId) {
        Long classroomId = request.getClassroomId();
        String studentAccountId = request.getStudentAccountId();
        Member member = validateStudent(studentAccountId);
        Classroom classroom = validateClassroom(classroomId, myId);
        // 원래 구현은 학생 정보 입력 -> 계정 연결이었는데, 그냥 멤버를 학생으로 바로 추가하면서 studentNum도 그냥 이런 로직으로 임시방편.
        int nextNumber = studentRepository.countByClassroomId(classroomId) + 1;
        Student cm = Student.of(classroom, member, member.getUsername(), nextNumber);

        Student savedStudent = studentRepository.save(cm);

        return CreateStudentResponse.from(savedStudent);

    }

    private Member validateStudent(String accountId) {
        return memberRepository.findByAccountId(accountId)
                .map(m -> {
                    if (m.getStatus() == MemberStatus.WITHDRAWN) {
                        log.error("This account has been withdrawn.");
                        throw new ConflictException("This account has been withdrawn.");
                    } else if (m.getStatus() == MemberStatus.BANNED) {
                        log.error("This account has been banned.");
                        throw new ConflictException("This account has been banned.");
                    }
                    if (m.getRole() != MemberRole.ROLE_STUDENT) {
                        log.error("This account has been banned.");
                        throw new ConflictException("이 계정은 학생이 아닙니다.");
                    }
                    return m;
                })
                .orElseThrow(() -> new NotFoundException("존재하지 않는 학생입니다."));
    }

    private Classroom validateClassroom(Long classId, Long myId) {
        int year = LocalDateTime.now().getYear();
        return classroomRepository.findByIdAndTeacher_IdAndYear(classId, myId, year)
                .orElseThrow(() -> new BadRequestException("학생을 추가할 수 없습니다"));
    }

    @Override
    public StudentDetailResponse getStudentDetailAsTeacher(Long teacherId, Long studentId) {

        Student student = getStudent(teacherId, studentId);
        FamilyRelation familyRelation = familyRelationRepository.findByChild_Id(student.getMember().getId())
                .orElseThrow(() -> new NotFoundException("가족이 없습니다."));
        Member parent = familyRelation.getParent();

        LocalDate today = LocalDate.now();
        Double recentOndo = diaryRepository.findTopByStudent_IdOrderByWrittenDateDescCreatedAtDesc(studentId)
                .filter(d -> d.getWrittenDate().isAfter(today.minusDays(2))) // 그저께(T-2)보다 이후면 오늘, 어제 포함
                .map(Diary::getOndo)
                .orElse(null);

        return StudentDetailResponse.of(student, parent, recentOndo);
    }

    private @NonNull Student getStudent(Long teacherId, Long studentId) {
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new NotFoundException("학생을 찾을 수 없습니다."));

        Long classroomId = student.getClassroom().getId();

        if (!classroomRepository.existsByIdAndTeacher_Id(classroomId, teacherId))
            throw new ForbiddenException("권한이 없습니다");
        return student;
    }

    @Override
    @Transactional
    public StudentDetailResponse updateStudentAsTeacher(Long teacherId, Long studentId, UpdateStudentRequest req) {
        Student student = getStudent(teacherId, studentId);

        if (req.getName() != null) student.setName(req.getName());
        if (req.getStudentNumber() != null) student.setStudentNumber(req.getStudentNumber());
        if (req.getBirthDate() != null) student.setBirthDate(req.getBirthDate());
        if (req.getGender() != null) student.setGender(req.getGender());
        if (req.getMemo() != null) student.setMemo(req.getMemo());

        FamilyRelation familyRelation = familyRelationRepository.findByChild_Id(student.getMember().getId())
                .orElseThrow(() -> new NotFoundException("가족이 없습니다."));
        Member parent = familyRelation.getParent();

        LocalDate today = LocalDate.now();
        Double recentOndo = diaryRepository.findTopByStudent_IdOrderByWrittenDateDescCreatedAtDesc(studentId)
                .filter(d -> d.getWrittenDate().isAfter(today.minusDays(2))) // 그저께(T-2)보다 이후면 오늘, 어제 포함
                .map(Diary::getOndo)
                .orElse(null);

        return StudentDetailResponse.of(student, parent, recentOndo);
    }

    @Override
    @Transactional
    public void deleteStudentAsTeacher(Long teacherId, Long studentId) {
        Student student = getStudent(teacherId, studentId);

        studentRepository.delete(student);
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

                students.add(Student.of(classroom, null, name, Integer.parseInt(studentNo), gen, memo));

            }

            studentRepository.saveAll(students);

        } catch (IOException e) {
            throw new RuntimeException("엑셀 처리 실패", e);
        }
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

    @Override
    public StudentDetailResponse myInfo(Long classroomId, Long myId) {
        Student student = studentRepository.findByMemberIdAndClassroomId(myId, classroomId)
                .orElseThrow(() -> new NotFoundException("요청하신 반에 내 학생 정보가 없습니다."));

        FamilyRelation familyRelation = familyRelationRepository.findByChild_Id(student.getMember().getId())
                .orElseThrow(() -> new NotFoundException("가족이 없습니다."));
        Member parent = familyRelation.getParent();

        LocalDate today = LocalDate.now();
        Double recentOndo = diaryRepository.findTopByStudent_IdOrderByWrittenDateDescCreatedAtDesc(student.getId())
                .filter(d -> d.getWrittenDate().isAfter(today.minusDays(2))) // 그저께(T-2)보다 이후면 오늘, 어제 포함
                .map(Diary::getOndo)
                .orElse(null);

        return StudentDetailResponse.of(student, parent, recentOndo);
    }

    @Override
    @Transactional
    public String uploadProfileImage(Long teacherId, Long studentId, MultipartFile file) {
        Student student = getStudent(teacherId, studentId);

        // S3 키 생성: students/profile/{studentId}_{timestamp}.{extension}
        String originalFilename = file.getOriginalFilename();
        String extension = originalFilename != null && originalFilename.contains(".")
                ? originalFilename.substring(originalFilename.lastIndexOf("."))
                : ".png";
        String key = "students/profile/" + studentId + "_" + System.currentTimeMillis() + extension;

        // S3 업로드
        String imageUrl = s3Uploader.upload(file, key);

        // DB에 URL 저장
        student.setProfileImageUrl(imageUrl);

        return imageUrl;
    }

}
