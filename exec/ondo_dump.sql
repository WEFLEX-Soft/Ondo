-- =========================================================
-- 온도(ONDO) 프로젝트 DB 덤프 (DDL + 시드 데이터)
-- Database: ondo
-- Engine: MySQL 8.0
-- Charset: utf8mb4 / utf8mb4_unicode_ci
-- =========================================================

SET NAMES utf8mb4;
SET CHARACTER_SET_CLIENT = utf8mb4;
SET CHARACTER_SET_CONNECTION = utf8mb4;
SET CHARACTER_SET_RESULTS = utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- -----------------------------------------------------------
-- 1. member (회원)
-- -----------------------------------------------------------
CREATE TABLE member (
    id                BIGINT AUTO_INCREMENT PRIMARY KEY,
    account_id        VARCHAR(50)  NOT NULL UNIQUE,
    email             VARCHAR(100) NOT NULL UNIQUE,
    username          VARCHAR(50)  NOT NULL,
    phone_number      VARCHAR(20)  NULL,
    profile_image_url VARCHAR(512) NULL,
    role              VARCHAR(20)  NOT NULL DEFAULT 'ROLE_USER',
    status            VARCHAR(20)  NOT NULL DEFAULT 'ACTIVE',
    created_at        DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at        DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    deleted_at        DATETIME(6)  NULL,
    auth_version      BIGINT       NOT NULL
);

-- -----------------------------------------------------------
-- 2. auth (인증 정보)
-- -----------------------------------------------------------
CREATE TABLE auth (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    member_id   BIGINT       NOT NULL,
    provider    VARCHAR(20)  NOT NULL,
    provider_id VARCHAR(100) NOT NULL,
    password    VARCHAR(255) NULL,
    created_at  DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at  DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),

    CONSTRAINT fk_auth_member FOREIGN KEY (member_id) REFERENCES member (id) ON DELETE CASCADE,
    CONSTRAINT uq_auth_provider_id UNIQUE (provider, provider_id)
);

-- -----------------------------------------------------------
-- 3. classroom (학급)
-- -----------------------------------------------------------
CREATE TABLE classroom (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    teacher_id   BIGINT       NOT NULL,
    name        VARCHAR(50)  NOT NULL,
    year        INT          NOT NULL,
    grade       INT          NOT NULL,
    description VARCHAR(200) NULL,
    created_at  DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at  DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),

    CONSTRAINT fk_classroom_teacher FOREIGN KEY (teacher_id) REFERENCES member (id) ON DELETE CASCADE
);

CREATE INDEX idx_classroom_teacher_id ON classroom(teacher_id);

-- -----------------------------------------------------------
-- 4. student (학생)
-- -----------------------------------------------------------
CREATE TABLE student (
    id                BIGINT AUTO_INCREMENT PRIMARY KEY,
    classroom_id      BIGINT       NOT NULL,
    member_id         BIGINT       NULL,
    name              VARCHAR(20)  NOT NULL,
    profile_image_url VARCHAR(512) NULL,
    student_number    INT          NOT NULL,
    birth_date        DATE         NULL,
    gender            VARCHAR(10)  NULL,
    memo              VARCHAR(500) NULL,

    address           VARCHAR(255) NULL,
    height            DOUBLE       NULL,
    weight            DOUBLE       NULL,
    blood_type        VARCHAR(5)   NULL,
    allergy           VARCHAR(500) NULL,
    family_info       VARCHAR(500) NULL,
    dream             VARCHAR(100) NULL,
    hobby             VARCHAR(255) NULL,

    ondo              DOUBLE       NOT NULL DEFAULT 50.0,

    created_at        DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at        DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),

    CONSTRAINT fk_student_classroom FOREIGN KEY (classroom_id) REFERENCES classroom (id) ON DELETE CASCADE,
    CONSTRAINT fk_student_member FOREIGN KEY (member_id) REFERENCES member (id) ON DELETE SET NULL,
    CONSTRAINT uq_student_classroom_number UNIQUE (classroom_id, student_number)
);

CREATE INDEX idx_student_classroom_id ON student(classroom_id);

-- -----------------------------------------------------------
-- 5. family_relation (가족 관계)
-- -----------------------------------------------------------
CREATE TABLE family_relation (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    child_id    BIGINT      NOT NULL UNIQUE,
    parent_id   BIGINT      NOT NULL,
    created_at  DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at  DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),

    CONSTRAINT fk_family_child FOREIGN KEY (child_id) REFERENCES member (id) ON DELETE CASCADE,
    CONSTRAINT fk_family_parent FOREIGN KEY (parent_id) REFERENCES member (id) ON DELETE CASCADE
);

CREATE INDEX idx_family_parent ON family_relation(parent_id);

-- -----------------------------------------------------------
-- 6. diary (일기)
-- -----------------------------------------------------------
CREATE TABLE diary (
    id           BIGINT AUTO_INCREMENT PRIMARY KEY,
    student_id   BIGINT       NOT NULL,
    classroom_id BIGINT       NOT NULL,
    content      TEXT         NOT NULL,
    written_date DATE         NOT NULL,
    mood         VARCHAR(20)  NULL,
    ai_emotion   VARCHAR(20)  NULL,
    ai_analysis  TEXT         NULL,
    ondo         DOUBLE       NULL,
    created_at   DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at   DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),

    CONSTRAINT fk_diary_student FOREIGN KEY (student_id) REFERENCES student (id) ON DELETE CASCADE,
    CONSTRAINT fk_diary_classroom FOREIGN KEY (classroom_id) REFERENCES classroom (id) ON DELETE CASCADE
);

CREATE INDEX idx_diary_student_id ON diary(student_id);
CREATE INDEX idx_diary_classroom_date ON diary(classroom_id, written_date);

-- -----------------------------------------------------------
-- 7. diary_draft (일기 초안 - OCR)
-- -----------------------------------------------------------
CREATE TABLE diary_draft (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    student_id BIGINT NOT NULL,
    classroom_id BIGINT NOT NULL,
    request_id VARCHAR(64) NOT NULL,
    image_ref VARCHAR(500) NOT NULL,
    ocr_json_ref VARCHAR(500),
    draft_content TEXT NOT NULL,
    llm_confidence DOUBLE NOT NULL,
    needs_review TINYINT(1) NOT NULL,
    sentiment VARCHAR(20),
    status VARCHAR(20) NOT NULL,
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NOT NULL,

    FOREIGN KEY (student_id) REFERENCES student (id),
    FOREIGN KEY (classroom_id) REFERENCES classroom (id),
    INDEX idx_draft_student (student_id),
    INDEX idx_draft_classroom (classroom_id)
);

-- -----------------------------------------------------------
-- 8. observation_log (관찰 기록)
-- -----------------------------------------------------------
CREATE TABLE observation_log (
    id               BIGINT AUTO_INCREMENT PRIMARY KEY,
    classroom_id     BIGINT       NOT NULL,
    student_id       BIGINT       NOT NULL,
    content          TEXT         NOT NULL,
    observation_date DATE         NOT NULL,
    category         VARCHAR(20)  NOT NULL,
    version          BIGINT       NOT NULL DEFAULT 0,
    created_at       DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at       DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),

    CONSTRAINT fk_observation_classroom FOREIGN KEY (classroom_id) REFERENCES classroom (id) ON DELETE CASCADE,
    CONSTRAINT fk_observation_student FOREIGN KEY (student_id) REFERENCES student (id) ON DELETE CASCADE
);

CREATE INDEX idx_observation_student_date ON observation_log(student_id, observation_date);
CREATE INDEX idx_observation_classroom_date ON observation_log(classroom_id, observation_date);

-- -----------------------------------------------------------
-- 9. observation_log_history (관찰 기록 히스토리)
-- -----------------------------------------------------------
CREATE TABLE observation_log_history (
    id                 BIGINT AUTO_INCREMENT PRIMARY KEY,
    observation_log_id BIGINT       NOT NULL,
    content            TEXT         NOT NULL,
    observation_date   DATE         NOT NULL,
    category           VARCHAR(20)  NOT NULL,
    version            BIGINT       NOT NULL,
    created_at       DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at       DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),

    CONSTRAINT fk_history_log FOREIGN KEY (observation_log_id) REFERENCES observation_log (id) ON DELETE CASCADE
);

CREATE INDEX idx_history_log_id ON observation_log_history(observation_log_id, version);

-- -----------------------------------------------------------
-- 10. notice (알림장)
-- -----------------------------------------------------------
CREATE TABLE notice (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    text TEXT NOT NULL,
    notice_date DATE NOT NULL,
    classroom_id BIGINT NOT NULL,
    created_at DATETIME(6) DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6) DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),

    CONSTRAINT fk_notice_classroom FOREIGN KEY (classroom_id) REFERENCES classroom (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------
-- 11. schedule (상담 일정)
-- -----------------------------------------------------------
CREATE TABLE schedule (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    teacher_id BIGINT NOT NULL,
    student_id BIGINT NOT NULL,
    scheduled_at DATETIME NOT NULL,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,

    FOREIGN KEY (teacher_id) REFERENCES member (id),
    FOREIGN KEY (student_id) REFERENCES member (id)
);

-- -----------------------------------------------------------
-- 12. meeting (상담 기록)
-- -----------------------------------------------------------
CREATE TABLE meeting (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    teacher_id BIGINT,
    student_id BIGINT,
    parent_id BIGINT,
    schedule_id BIGINT,
    meeting_type VARCHAR(20),
    category VARCHAR(50),
    meeting_duration INT,
    s3key VARCHAR(255),
    original_file_name VARCHAR(255),
    memo TEXT,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (teacher_id) REFERENCES member (id),
    FOREIGN KEY (student_id) REFERENCES member (id),
    FOREIGN KEY (parent_id) REFERENCES member (id),
    FOREIGN KEY (schedule_id) REFERENCES schedule (id)
);

-- -----------------------------------------------------------
-- 13. meeting_content (상담 내용 요약)
-- -----------------------------------------------------------
CREATE TABLE meeting_content (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    meeting_id BIGINT NOT NULL,
    category_summaries JSON,
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NOT NULL,

    UNIQUE (meeting_id),
    FOREIGN KEY (meeting_id) REFERENCES meeting (id) ON DELETE CASCADE
);

-- -----------------------------------------------------------
-- 14. meeting_utterance (상담 발화 기록)
-- -----------------------------------------------------------
CREATE TABLE meeting_utterance (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    meeting_id BIGINT NOT NULL,
    speaker_role VARCHAR(20) NOT NULL,
    speaker_id BIGINT NOT NULL,
    content TEXT NOT NULL,
    absolute_start BIGINT NOT NULL,
    duration_ms INT,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,

    FOREIGN KEY (meeting_id) REFERENCES meeting (id) ON DELETE CASCADE
);

-- -----------------------------------------------------------
-- 15. meeting_log (상담일지)
-- -----------------------------------------------------------
CREATE TABLE meeting_log (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    meeting_id BIGINT NOT NULL,
    content LONGTEXT NOT NULL,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,

    UNIQUE KEY uk_meeting_log_meeting (id),
    FOREIGN KEY (meeting_id) REFERENCES meeting (id) ON DELETE CASCADE
);

-- -----------------------------------------------------------
-- 16. self_intro_question (자기소개 질문)
-- -----------------------------------------------------------
CREATE TABLE self_intro_question (
    id BIGINT NOT NULL AUTO_INCREMENT,
    classroom_id BIGINT NOT NULL,
    content VARCHAR(300) NOT NULL,
    order_no INT NOT NULL,
    active TINYINT(1) NOT NULL DEFAULT 1,
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NOT NULL,
    PRIMARY KEY (id),
    KEY idx_self_intro_question_classroom_active (classroom_id, active),
    KEY idx_self_intro_question_classroom_orderno (classroom_id, order_no),
    CONSTRAINT fk_self_intro_question_classroom
        FOREIGN KEY (classroom_id) REFERENCES classroom (id)
        ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- -----------------------------------------------------------
-- 17. self_intro_answer (자기소개 답변)
-- -----------------------------------------------------------
CREATE TABLE self_intro_answer (
    id BIGINT NOT NULL AUTO_INCREMENT,
    student_id BIGINT NOT NULL,
    question_id BIGINT NOT NULL,
    answer LONGTEXT NOT NULL,
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uq_self_intro_answer_student_question (student_id, question_id),
    KEY idx_self_intro_answer_student (student_id),
    KEY idx_self_intro_answer_question (question_id),
    CONSTRAINT fk_self_intro_answer_student
        FOREIGN KEY (student_id) REFERENCES student (id)
        ON DELETE CASCADE,
    CONSTRAINT fk_self_intro_answer_question
        FOREIGN KEY (question_id) REFERENCES self_intro_question (id)
        ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- -----------------------------------------------------------
-- 18. class_schedule (학급 일정/시간표)
-- -----------------------------------------------------------
CREATE TABLE class_schedule (
    id BIGINT NOT NULL AUTO_INCREMENT,
    classroom_id BIGINT NOT NULL,
    student_id BIGINT NULL,
    created_by BIGINT NULL,
    category VARCHAR(20) NOT NULL,
    date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    title VARCHAR(80) NOT NULL,
    content VARCHAR(2000) NULL,
    deleted_at DATETIME NULL,
    version BIGINT NULL,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,
    PRIMARY KEY (id),
    INDEX idx_class_schedule_classroom_date (classroom_id, date),
    CONSTRAINT fk_class_schedule_classroom
        FOREIGN KEY (classroom_id) REFERENCES classroom(id),
    CONSTRAINT fk_class_schedule_created_by
        FOREIGN KEY (created_by) REFERENCES member(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

SET FOREIGN_KEY_CHECKS = 1;

-- 1. Member (회원 생성)
-- student: phone_number NULL 유지
-- parent, teacher: phone_number 고유값 부여
INSERT INTO member (id, account_id, email, username, phone_number, profile_image_url, role, status, created_at, updated_at, deleted_at, auth_version) VALUES
-- 학생 (전화번호 없음)
(1, 'student0', 'student0@test.com', '강하준', NULL, NULL, 'ROLE_STUDENT', 'ACTIVE', NOW(), NOW(), NULL, 1),
(2, 'student1', 'student1@test.com', '박시우', NULL, NULL, 'ROLE_STUDENT', 'ACTIVE', NOW(), NOW(), NULL, 1),
(3, 'student2', 'student2@test.com', '서유준', NULL, NULL, 'ROLE_STUDENT', 'ACTIVE', NOW(), NOW(), NULL, 1),
(4, 'student3', 'student3@test.com', '윤도윤', NULL, NULL, 'ROLE_STUDENT', 'ACTIVE', NOW(), NOW(), NULL, 1),
(5, 'student4', 'student4@test.com', '최서준', NULL, NULL, 'ROLE_STUDENT', 'ACTIVE', NOW(), NOW(), NULL, 1),
(6, 'student5', 'student5@test.com', '김아윤', NULL, NULL, 'ROLE_STUDENT', 'ACTIVE', NOW(), NOW(), NULL, 1),
(7, 'student6', 'student6@test.com', '송이서', NULL, NULL, 'ROLE_STUDENT', 'ACTIVE', NOW(), NOW(), NULL, 1),
(8, 'student7', 'student7@test.com', '오서아', NULL, NULL, 'ROLE_STUDENT', 'ACTIVE', NOW(), NOW(), NULL, 1),
(9, 'student8', 'student8@test.com', '이하윤', NULL, NULL, 'ROLE_STUDENT', 'ACTIVE', NOW(), NOW(), NULL, 1),
(10, 'student9', 'student9@test.com', '한지안', NULL, NULL, 'ROLE_STUDENT', 'ACTIVE', NOW(), NOW(), NULL, 1),

-- 학부모 (전화번호 부여: 010-1234-0011 ~ 0020)
(11, 'parent0', 'parent0@test.com', '이지은', '010-1234-0011', NULL, 'ROLE_PARENT', 'ACTIVE', NOW(), NOW(), NULL, 1),
(12, 'parent1', 'parent1@test.com', '최윤서', '010-1234-0012', NULL, 'ROLE_PARENT', 'ACTIVE', NOW(), NOW(), NULL, 1),
(13, 'parent2', 'parent2@test.com', '김나영', '010-1234-0013', NULL, 'ROLE_PARENT', 'ACTIVE', NOW(), NOW(), NULL, 1),
(14, 'parent3', 'parent3@test.com', '정다운', '010-1234-0014', NULL, 'ROLE_PARENT', 'ACTIVE', NOW(), NOW(), NULL, 1),
(15, 'parent4', 'parent4@test.com', '임예진', '010-1234-0015', NULL, 'ROLE_PARENT', 'ACTIVE', NOW(), NOW(), NULL, 1),
(16, 'parent5', 'parent5@test.com', '박소희', '010-1234-0016', NULL, 'ROLE_PARENT', 'ACTIVE', NOW(), NOW(), NULL, 1),
(17, 'parent6', 'parent6@test.com', '한지수', '010-1234-0017', NULL, 'ROLE_PARENT', 'ACTIVE', NOW(), NOW(), NULL, 1),
(18, 'parent7', 'parent7@test.com', '백지아', '010-1234-0018', NULL, 'ROLE_PARENT', 'ACTIVE', NOW(), NOW(), NULL, 1),
(19, 'parent8', 'parent8@test.com', '조유리', '010-1234-0019', NULL, 'ROLE_PARENT', 'ACTIVE', NOW(), NOW(), NULL, 1),
(20, 'parent9', 'parent9@test.com', '권미란', '010-1234-0020', NULL, 'ROLE_PARENT', 'ACTIVE', NOW(), NOW(), NULL, 1),

-- 선생님 (전화번호 부여: 010-9999-9999)
(21, 'teacher', 'teacher@test.com', '조효은', '010-9999-9999', NULL, 'ROLE_TEACHER', 'ACTIVE', NOW(), NOW(), NULL, 1);

-- 2. Auth (인증 정보)
-- created_at, updated_at 명시
INSERT INTO auth (member_id, provider, provider_id, password, created_at, updated_at) VALUES
(1, 'LOCAL', 'student0@test.com', '$2a$10$UsGHufGowYnCM6YG2rIHFOLGaP6r58K0CH9NryESVu4JJOawWh572', NOW(), NOW()),
(2, 'LOCAL', 'student1@test.com', '$2a$10$UsGHufGowYnCM6YG2rIHFOLGaP6r58K0CH9NryESVu4JJOawWh572', NOW(), NOW()),
(3, 'LOCAL', 'student2@test.com', '$2a$10$UsGHufGowYnCM6YG2rIHFOLGaP6r58K0CH9NryESVu4JJOawWh572', NOW(), NOW()),
(4, 'LOCAL', 'student3@test.com', '$2a$10$UsGHufGowYnCM6YG2rIHFOLGaP6r58K0CH9NryESVu4JJOawWh572', NOW(), NOW()),
(5, 'LOCAL', 'student4@test.com', '$2a$10$UsGHufGowYnCM6YG2rIHFOLGaP6r58K0CH9NryESVu4JJOawWh572', NOW(), NOW()),
(6, 'LOCAL', 'student5@test.com', '$2a$10$UsGHufGowYnCM6YG2rIHFOLGaP6r58K0CH9NryESVu4JJOawWh572', NOW(), NOW()),
(7, 'LOCAL', 'student6@test.com', '$2a$10$UsGHufGowYnCM6YG2rIHFOLGaP6r58K0CH9NryESVu4JJOawWh572', NOW(), NOW()),
(8, 'LOCAL', 'student7@test.com', '$2a$10$UsGHufGowYnCM6YG2rIHFOLGaP6r58K0CH9NryESVu4JJOawWh572', NOW(), NOW()),
(9, 'LOCAL', 'student8@test.com', '$2a$10$UsGHufGowYnCM6YG2rIHFOLGaP6r58K0CH9NryESVu4JJOawWh572', NOW(), NOW()),
(10, 'LOCAL', 'student9@test.com', '$2a$10$UsGHufGowYnCM6YG2rIHFOLGaP6r58K0CH9NryESVu4JJOawWh572', NOW(), NOW()),
(11, 'LOCAL', 'parent0@test.com', '$2a$10$UsGHufGowYnCM6YG2rIHFOLGaP6r58K0CH9NryESVu4JJOawWh572', NOW(), NOW()),
(12, 'LOCAL', 'parent1@test.com', '$2a$10$UsGHufGowYnCM6YG2rIHFOLGaP6r58K0CH9NryESVu4JJOawWh572', NOW(), NOW()),
(13, 'LOCAL', 'parent2@test.com', '$2a$10$UsGHufGowYnCM6YG2rIHFOLGaP6r58K0CH9NryESVu4JJOawWh572', NOW(), NOW()),
(14, 'LOCAL', 'parent3@test.com', '$2a$10$UsGHufGowYnCM6YG2rIHFOLGaP6r58K0CH9NryESVu4JJOawWh572', NOW(), NOW()),
(15, 'LOCAL', 'parent4@test.com', '$2a$10$UsGHufGowYnCM6YG2rIHFOLGaP6r58K0CH9NryESVu4JJOawWh572', NOW(), NOW()),
(16, 'LOCAL', 'parent5@test.com', '$2a$10$UsGHufGowYnCM6YG2rIHFOLGaP6r58K0CH9NryESVu4JJOawWh572', NOW(), NOW()),
(17, 'LOCAL', 'parent6@test.com', '$2a$10$UsGHufGowYnCM6YG2rIHFOLGaP6r58K0CH9NryESVu4JJOawWh572', NOW(), NOW()),
(18, 'LOCAL', 'parent7@test.com', '$2a$10$UsGHufGowYnCM6YG2rIHFOLGaP6r58K0CH9NryESVu4JJOawWh572', NOW(), NOW()),
(19, 'LOCAL', 'parent8@test.com', '$2a$10$UsGHufGowYnCM6YG2rIHFOLGaP6r58K0CH9NryESVu4JJOawWh572', NOW(), NOW()),
(20, 'LOCAL', 'parent9@test.com', '$2a$10$UsGHufGowYnCM6YG2rIHFOLGaP6r58K0CH9NryESVu4JJOawWh572', NOW(), NOW()),
(21, 'LOCAL', 'teacher@test.com', '$2a$10$UsGHufGowYnCM6YG2rIHFOLGaP6r58K0CH9NryESVu4JJOawWh572', NOW(), NOW());

-- 3. Classroom (학급)
-- created_at, updated_at 명시
INSERT INTO classroom (id, teacher_id, name, year, grade, description, created_at, updated_at) VALUES
(1, 21, '3학년 4반', 2026, 1, '바르게 자라자.', NOW(), NOW());

-- 4. Student (학생 정보) - 2016년생 수정 및 member_id 순 정렬
INSERT INTO student (
classroom_id, member_id, name, profile_image_url, student_number,
birth_date, gender, memo,
address, height, weight, blood_type, allergy, family_info, dream, hobby,
created_at, updated_at
) VALUES
-- Student 1
(1, 1, '강하준', 'https://ondo-a604.s3.ap-northeast-2.amazonaws.com/students/profile/남자학생1.png', 1,
'2016-03-15', 'MALE', NULL,
'서울시 관악구 행운길 55, 행운푸르지오 101동 402호 (08711)', 125.5, 26.0, 'A', '땅콩', '부, 모, 여동생', '과학자', '레고 조립',
NOW(), NOW()),

-- Student 2
(1, 2, '박시우', 'https://ondo-a604.s3.ap-northeast-2.amazonaws.com/students/profile/남자학생2.png', 2,
'2016-06-25', 'MALE', NULL,
'서울시 관악구 행운길 55, 행운푸르지오 103동 1501호 (08711)', 128.0, 29.5, 'B', NULL, '부, 모, 형', '축구선수', '축구',
NOW(), NOW()),

-- Student 3
(1, 3, '서유준', 'https://ondo-a604.s3.ap-northeast-2.amazonaws.com/students/profile/남자학생3.png', 3,
'2016-01-10', 'MALE', NULL,
'서울시 관악구 행운2길 18-4 (08712)', 122.0, 24.0, 'O', '복숭아', '부, 모, 조부, 조모', '유튜버', '마인크래프트',
NOW(), NOW()),

-- Student 4
(1, 4, '윤도윤', 'https://ondo-a604.s3.ap-northeast-2.amazonaws.com/students/profile/남자학생4.png', 4,
'2016-09-08', 'MALE', NULL,
'서울시 관악구 남부순환로 1892-1 (08714)', 130.2, 32.0, 'AB', '꽃가루', '부, 모, 조모', '경찰관', '태권도',
NOW(), NOW()),

-- Student 5
(1, 5, '최서준', 'https://ondo-a604.s3.ap-northeast-2.amazonaws.com/students/profile/남자학생5.png', 5,
'2016-12-25', 'MALE', NULL,
'서울시 관악구 관악로 210, 미래아이파크 101동 708호 (08715)', 121.5, 22.5, 'A', NULL, '부, 모, 누나', '의사', '자전거 타기',
NOW(), NOW()),

-- Student 6
(1, 6, '김아윤', 'https://ondo-a604.s3.ap-northeast-2.amazonaws.com/students/profile/여자학생1.png', 6,
'2016-04-04', 'FEMALE', NULL,
'서울시 관악구 관악로 210, 미래아이파크 102동 1201호 (08715)', 126.8, 28.0, 'O', '우유', '부, 모, 남동생', '피아니스트', '피아노',
NOW(), NOW()),

-- Student 7
(1, 7, '송이서', 'https://ondo-a604.s3.ap-northeast-2.amazonaws.com/students/profile/여자학생2.png', 7,
'2016-08-15', 'FEMALE', NULL,
'서울시 관악구 행운10길 12, 행운그린빌라 202호 (08713)', 119.0, 21.0, 'B', NULL, '부, 모, 오빠, 외조모', '아이돌', '방송댄스',
NOW(), NOW()),

-- Student 8
(1, 8, '오서아', 'https://ondo-a604.s3.ap-northeast-2.amazonaws.com/students/profile/여자학생3.png', 8,
'2016-11-11', 'FEMALE', NULL,
'서울시 관악구 행운10길 12, 행운그린빌라 301호 (08713)', 124.0, 25.0, 'AB', '갑각류', '부, 모, 오빠, 언니', '스트리머', '모바일 게임',
NOW(), NOW()),

-- Student 9
(1, 9, '이하윤', 'https://ondo-a604.s3.ap-northeast-2.amazonaws.com/students/profile/여자학생4.png', 9,
'2016-02-20', 'FEMALE', NULL,
'서울시 관악구 관악로 210, 미래아이파크 104동 505호 (08715)', 127.5, 30.0, 'O', NULL, '부, 모', '요리사', '그림 그리기',
NOW(), NOW()),

-- Student 10
(1, 10, '한지안', 'https://ondo-a604.s3.ap-northeast-2.amazonaws.com/students/profile/여자학생5.png', 10,
'2016-10-03', 'FEMALE', NULL,
'서울시 관악구 행운길 55, 행운푸르지오 102동 903호 (08711)', 123.0, 27.0, 'A', '먼지', '부, 모, 외조부', '대통령', '책 읽기',
NOW(), NOW());

-- 5. FamilyRelation (가족 관계)
-- created_at, updated_at 명시
INSERT INTO family_relation (child_id, parent_id, created_at, updated_at) VALUES
(1, 11, NOW(), NOW()),
(2, 12, NOW(), NOW()),
(3, 13, NOW(), NOW()),
(4, 14, NOW(), NOW()),
(5, 15, NOW(), NOW()),
(6, 16, NOW(), NOW()),
(7, 17, NOW(), NOW()),
(8, 18, NOW(), NOW()),
(9, 19, NOW(), NOW()),
(10, 20, NOW(), NOW());

INSERT INTO diary (student_id, classroom_id, content, written_date, mood, ai_emotion, ai_analysis, ondo, created_at, updated_at) VALUES
 (1, 1, '오늘 급식에 스파게티가 나와서 진짜 맛있었다. 친구랑 두 번 먹었다.', '2026-02-02', 'HAPPY', 'HAPPY', '급식 시간을 즐겁게 보내며 또래 관계도 원만해 보입니다.', 90.0, NOW(), NOW()),
 (1, 1, '받아쓰기 공책을 잃어버려서 속상했다. 엄마한테 혼날까 봐 걱정된다.', '2026-02-03', 'SAD', 'SAD', '물건을 잃어버려 위축된 마음을 다독여주면 좋겠습니다.', 30.0, NOW(), NOW()),
 (1, 1, '체육 시간에 술래잡기를 했다. 내가 술래를 해서 힘들었지만 재밌었다.', '2026-02-04', 'HAPPY', 'HAPPY', '신체 활동을 통해 에너지를 긍정적으로 발산하고 있습니다.', 75.0, NOW(), NOW()),
 (1, 1, '오늘 서아에게 고백했는데 싫다고 했다. 너무 슬펐다. 나한테 사과하라고했다. 근데 안했다.', '2026-02-05', 'SAD', 'SAD', '대인 관계에서의 거절로 인해 심리적 위축과 상실감을 겪고 있습니다.', 10.0, NOW(), NOW()),

 (2, 1, '미술 시간에 내 그림을 선생님이 칭찬해주셨다. 기분이 날아갈 것 같았다.', '2026-02-02', 'HAPPY', 'HAPPY', '칭찬을 통해 자존감이 높아지고 긍정적인 성취감을 느꼈습니다.', 95.0, NOW(), NOW()),
 (2, 1, '비가 와서 놀이터에 못 나갔다. 집에서 텔레비전만 봐서 심심했다.', '2026-02-03', 'NORMAL', 'NORMAL', '바깥 활동을 못 해 지루함을 느끼고 있습니다.', 40.0, NOW(), NOW()),
 (2, 1, '단짝 친구랑 싸웠다. 나한테만 메롱을 해서 너무 미웠다.', '2026-02-04', 'SAD', 'SAD', '친구 관계에서 오는 갈등으로 마음이 상해 있어 세심한 관찰이 필요합니다.', 20.0, NOW(), NOW()),

 (3, 1, '엄마가 내가 좋아하는 로봇 장난감을 사주셨다. 빨리 집에 가서 놀고 싶다.', '2026-02-02', 'HAPPY', 'HAPPY', '가족과의 긍정적인 상호작용으로 기대감에 차 있습니다.', 92.0, NOW(), NOW()),
 (3, 1, '수학 숙제가 너무 어려워서 하기 싫었다. 숫자가 꼬불꼬불 지렁이 같다.', '2026-02-03', 'SAD', 'SAD', '학습에 대한 부담감을 조금 느끼고 있어 격려가 필요합니다.', 35.0, NOW(), NOW()),
 (3, 1, '오늘은 그냥 학교 갔다가 학원 갔다. 특별한 일은 없었다.', '2026-02-04', 'NORMAL', 'NORMAL', '반복되는 일상 속에서 차분한 하루를 보냈습니다.', 50.0, NOW(), NOW()),

 (4, 1, '넘어져서 무릎이 까졌다. 피가 나서 눈물이 찔끔 났다.', '2026-02-02', 'SAD', 'SAD', '신체적인 아픔과 놀란 마음을 위로해주는 것이 좋겠습니다.', 25.0, NOW(), NOW()),
 (4, 1, '보건실 선생님이 밴드를 붙여주셔서 금방 괜찮아졌다. 선생님 감사합니다.', '2026-02-03', 'NORMAL', 'NORMAL', '도움을 받아 안정을 되찾고 감사함을 표현할 줄 압니다.', 55.0, NOW(), NOW()),
 (4, 1, '주말에 아빠랑 자전거 타기로 약속했다. 빨리 토요일이 오면 좋겠다.', '2026-02-04', 'HAPPY', 'HAPPY', '가족과의 약속을 기다리며 긍정적인 기대감을 가지고 있습니다.', 85.0, NOW(), NOW()),

 (5, 1, '오늘 짝꿍이 지우개를 빌려줬다. 나도 다음에 빌려줘야지.', '2026-02-02', 'HAPPY', 'HAPPY', '친구와 도움을 주고받으며 사회성이 잘 자라고 있습니다.', 80.0, NOW(), NOW()),
 (5, 1, '집에 오는 길에 강아지를 봤다. 너무 귀여워서 계속 쳐다봤다.', '2026-02-03', 'HAPPY', 'HAPPY', '동물에 대한 호기심과 순수한 애정이 드러납니다.', 85.0, NOW(), NOW()),
 (5, 1, '형아가 내 과자를 뺏어 먹었다. 진짜 짜증 났다.', '2026-02-04', 'SAD', 'SAD', '형제 관계에서의 사소한 다툼으로 속상해하고 있습니다.', 30.0, NOW(), NOW()),

 (6, 1, '학교 가는 길에 꽃이 폈다. 노란색 꽃이 참 예뻤다.', '2026-02-02', 'NORMAL', 'HAPPY', '주변 환경의 아름다움을 발견하는 고운 마음씨를 가졌습니다.', 65.0, NOW(), NOW()),
 (6, 1, '발표할 때 목소리가 작다고 친구들이 웃었다. 부끄러웠다.', '2026-02-03', 'SAD', 'SAD', '발표 상황에서 위축감을 느껴 자신감을 북돋아 줄 필요가 있습니다.', 15.0, NOW(), NOW()),
 (6, 1, '집에서 김치볶음밥을 해먹었다. 매웠지만 물이랑 먹으니 맛있었다.', '2026-02-04', 'HAPPY', 'HAPPY', '식사 경험을 긍정적으로 받아들이며 씩씩하게 성장 중입니다.', 80.0, NOW(), NOW()),

 (7, 1, '오늘은 청소 당번이었다. 칠판을 닦았는데 깨끗해져서 기분이 좋았다.', '2026-02-02', 'NORMAL', 'HAPPY', '자신의 역할을 수행하며 뿌듯함과 보람을 느끼고 있습니다.', 70.0, NOW(), NOW()),
 (7, 1, '줄넘기 연습을 했는데 자꾸 걸려서 화가 났다. 나는 왜 못할까.', '2026-02-03', 'SAD', 'SAD', '노력만큼 결과가 나오지 않아 속상해하고 있습니다.', 30.0, NOW(), NOW()),
 (7, 1, '어제 못했던 줄넘기를 오늘 3개나 했다! 연습하니까 된다.', '2026-02-04', 'HAPPY', 'HAPPY', '성취감을 통해 끈기와 노력의 중요성을 배우고 있습니다.', 88.0, NOW(), NOW()),

 (8, 1, '아침에 늦잠을 자서 학교에 지각할 뻔했다. 심장이 쿵쿵 뛰었다.', '2026-02-02', 'SAD', 'NORMAL', '긴박했던 상황에 놀랐으나 무사히 등교하여 다행입니다.', 45.0, NOW(), NOW()),
 (8, 1, '도서관에서 재미있는 공룡 책을 빌렸다. 티라노사우루스가 짱이다.', '2026-02-03', 'HAPPY', 'HAPPY', '독서 활동에 흥미를 느끼며 관심 분야가 뚜렷합니다.', 85.0, NOW(), NOW()),
 (8, 1, '그냥 심심하다. 빨리 방학이 왔으면 좋겠다.', '2026-02-04', 'NORMAL', 'NORMAL', '일상의 지루함을 느끼고 있어 환기가 필요해 보입니다.', 45.0, NOW(), NOW()),

 (9, 1, '친구가 내 생일 파티에 온다고 했다. 초대장을 만들어서 줬다.', '2026-02-02', 'HAPPY', 'HAPPY', '친구들과의 행사를 주도하며 기대감에 부풀어 있습니다.', 90.0, NOW(), NOW()),
 (9, 1, '새로 산 신발을 신고 학교에 갔다. 발이 푹신푹신해서 편했다.', '2026-02-03', 'HAPPY', 'HAPPY', '새로운 물건에 대한 만족감으로 등굣길이 즐거웠습니다.', 85.0, NOW(), NOW()),
 (9, 1, '아끼는 연필 심이 부러졌다. 깎으면 되지만 그래도 슬프다.', '2026-02-04', 'SAD', 'SAD', '작은 일에도 감수성이 풍부하게 반응하고 있습니다.', 40.0, NOW(), NOW()),
 (9, 1, '급식에 나온 떡꼬치가 매콤달콤해서 최고였다. 나도 나중에 맛있는 떡꼬치를 만들어서 친구들한테 주고 싶다.', '2026-02-05', 'HAPPY', 'HAPPY', '맛있는 음식을 통해 행복을 느끼며 자신의 꿈과 연결 짓는 모습이 기특합니다.', 92.0, NOW(), NOW()),

 (10, 1, '눈이 왔으면 좋겠는데 날씨가 너무 맑다. 눈사람 만들고 싶은데.', '2026-02-02', 'NORMAL', 'NORMAL', '자신이 바라는 날씨가 아니어서 약간의 아쉬움을 느끼고 있습니다.', 45.0, NOW(), NOW()),
 (10, 1, '엄마랑 마트에 갔다. 내가 좋아하는 과자를 두 개나 샀다.', '2026-02-03', 'HAPPY', 'HAPPY', '원하는 것을 얻은 기쁨이 글에 잘 묻어납니다.', 85.0, NOW(), NOW()),
 (10, 1, '배가 아파서 점심을 조금밖에 못 먹었다. 기운이 없다.', '2026-02-04', 'SAD', 'SAD', '건강 상태가 좋지 않아 세심한 컨디션 체크가 필요합니다.', 20.0, NOW(), NOW()),
 (10, 1, '짝꿍이 색종이를 안 가져와서 내 것을 나눠줬다. 친구가 고맙다고 웃어서 나도 기분이 좋았다.', '2026-02-05', 'HAPPY', 'HAPPY', '친구에게 베푸는 기쁨을 알고 배려심 깊은 행동을 실천하여 사회성이 돋보입니다.', 88.0, NOW(), NOW());

INSERT INTO notice (text, notice_date, classroom_id, created_at, updated_at)
VALUES
('1. 비 예보 있음. 우산 챙겨오기\n2. 과학 34~35쪽 숙제(내일까지)\n3. 다음주 월요일 받아쓰기 15번 시험 공부해오기', '2026-02-02', 1, NOW(), NOW()),

('1. 다음주 월요일 받아쓰기 15번 시험 공부해오기\n2. 음악수업 준비물: 리코더', '2026-02-03', 1, NOW(), NOW()),

('1. 다음주 월요일 받아쓰기 15번 시험 공부해오기\n2. 내일 체육 수업 있음 : 체육복, 편한 신발 착용', '2026-02-04', 1, NOW(), NOW()),

('1. 다음주 월요일 받아쓰기 15번 시험 공부해오기\n2. 수학 문제집 42~43쪽 풀어오기\n3. 학부모 상담 신청서 제출 내일 마감\n4. 청결을 위해 실내화 세탁해오기', '2026-02-05', 1, NOW(), NOW());

INSERT INTO observation_log (classroom_id, student_id, observation_date, category, content, created_at, updated_at) VALUES
-- ==========================================
-- [Student 1] 남: 활발, 장난끼, 운동 좋아함
-- ==========================================
(1, 1, '2026-02-02', 'STUDY', '수학 익힘책 문제를 가장 먼저 풀고 친구들을 도와주는 모습이 기특함.', '2026-02-02 16:30:00', '2026-02-02 16:30:00'),
(1, 1, '2026-02-03', 'LIFE', '점심 급식 시간에 편식하지 않고 골고루 먹으려고 노력함.', '2026-02-03 16:30:00', '2026-02-03 16:30:00'),
(1, 1, '2026-02-04', 'RELATIONSHIP', '축구 경기 중 친구와 부딪혔으나 먼저 사과하고 일으켜 세워줌.', '2026-02-04 16:30:00', '2026-02-04 16:30:00'),
(1, 1, '2026-02-05', 'HEALTH', '체육 시간 이후 땀을 많이 흘려 수분 섭취를 지도함.', '2026-02-05 16:30:00', '2026-02-05 16:30:00'),
(1, 1, '2026-02-06', 'INCIDENT', '복도에서 뛰다가 선도부 형에게 주의를 받음.', '2026-02-06 16:30:00', '2026-02-06 16:30:00'),

-- ==========================================
-- [Student 2] 남: 차분, 독서광, 정리정돈
-- ==========================================
(1, 2, '2026-02-02', 'STUDY', '국어 시간에 발표 목소리는 작지만 내용은 매우 논리적임.', '2026-02-02 16:30:00', '2026-02-02 16:30:00'),
(1, 2, '2026-02-03', 'LIFE', '자신의 자리를 항상 깨끗하게 정리하며 사물함 정돈 상태가 우수함.', '2026-02-03 16:30:00', '2026-02-03 16:30:00'),
(1, 2, '2026-02-04', 'RELATIONSHIP', '쉬는 시간에 혼자 책을 읽지만 친구가 말을 걸면 친절하게 대답함.', '2026-02-04 16:30:00', '2026-02-04 16:30:00'),
(1, 2, '2026-02-05', 'HEALTH', '칠판 글씨가 잘 안 보인다고 하여 앞자리로 잠시 이동 조치함.', '2026-02-05 16:30:00', '2026-02-05 16:30:00'),
(1, 2, '2026-02-06', 'INCIDENT', '도서관 대출증을 잃어버려 재발급 절차를 안내함.', '2026-02-06 16:30:00', '2026-02-06 16:30:00'),

-- ==========================================
-- [Student 3] 남: 개구쟁이, 에너지 넘침, 만들기
-- ==========================================
(1, 3, '2026-02-02', 'STUDY', '과학 만들기 시간에 창의적인 아이디어를 냈으나 마무리가 조금 부족함.', '2026-02-02 16:30:00', '2026-02-02 16:30:00'),
(1, 3, '2026-02-03', 'LIFE', '수업 종이 울린 후에도 자리에 앉지 않고 돌아다녀 지도를 받음.', '2026-02-03 16:30:00', '2026-02-03 16:30:00'),
(1, 3, '2026-02-04', 'RELATIONSHIP', '친구를 놀리다가 울려서 화해시키고 사과 편지를 쓰게 함.', '2026-02-04 16:30:00', '2026-02-04 16:30:00'),
(1, 3, '2026-02-05', 'HEALTH', '점심을 급하게 먹고 체한 것 같아 보건실에 다녀옴.', '2026-02-05 16:30:00', '2026-02-05 16:30:00'),
(1, 3, '2026-02-06', 'INCIDENT', '미술 시간에 물통을 엎질러 바닥을 닦음.', '2026-02-06 16:30:00', '2026-02-06 16:30:00'),

-- ==========================================
-- [Student 4] 남: 리더십, 모범적, 배려
-- ==========================================
(1, 4, '2026-02-02', 'STUDY', '사회 시간에 모둠장을 맡아 토의를 원활하게 이끌어 나감.', '2026-02-02 16:30:00', '2026-02-02 16:30:00'),
(1, 4, '2026-02-03', 'LIFE', '선생님의 심부름을 책임감 있게 수행하고 인사를 잘함.', '2026-02-03 16:30:00', '2026-02-03 16:30:00'),
(1, 4, '2026-02-04', 'RELATIONSHIP', '다투고 있는 친구들 사이에서 중재 역할을 아주 잘 수행함.', '2026-02-04 16:30:00', '2026-02-04 16:30:00'),
(1, 4, '2026-02-05', 'HEALTH', '환절기라 기침을 조금 하여 따뜻한 물을 마시게 함.', '2026-02-05 16:30:00', '2026-02-05 16:30:00'),
(1, 4, '2026-02-06', 'INCIDENT', '우유 급식 팩이 터져 옷에 묻었으나 의연하게 대처함.', '2026-02-06 16:30:00', '2026-02-06 16:30:00'),

-- ==========================================
-- [Student 5] 남: 엉뚱함, 호기심, 지각
-- ==========================================
(1, 5, '2026-02-02', 'STUDY', '수업 내용과 관련 없는 질문을 많이 하지만 탐구심이 강함.', '2026-02-02 16:30:00', '2026-02-02 16:30:00'),
(1, 5, '2026-02-03', 'LIFE', '준비물을 챙겨오지 않아 짝꿍에게 빌려서 사용함.', '2026-02-03 16:30:00', '2026-02-03 16:30:00'),
(1, 5, '2026-02-04', 'RELATIONSHIP', '자신이 좋아하는 공룡 이야기를 친구들에게 신나게 설명함.', '2026-02-04 16:30:00', '2026-02-04 16:30:00'),
(1, 5, '2026-02-05', 'HEALTH', '눈 다래끼가 나서 안과 진료를 위해 조퇴함.', '2026-02-05 16:30:00', '2026-02-05 16:30:00'),
(1, 5, '2026-02-06', 'INCIDENT', '실내화 주머니를 운동장에 두고 와서 다시 가지러 감.', '2026-02-06 16:30:00', '2026-02-06 16:30:00'),

-- ==========================================
-- [Student 6] 여: 꼼꼼함, 모범생, 글씨 예쁨
-- ==========================================
(1, 6, '2026-02-02', 'STUDY', '알림장을 매우 꼼꼼하게 작성하며 글씨체가 단정함.', '2026-02-02 16:30:00', '2026-02-02 16:30:00'),
(1, 6, '2026-02-03', 'LIFE', '청소 시간에 맡은 구역을 성실하게 청소함.', '2026-02-03 16:30:00', '2026-02-03 16:30:00'),
(1, 6, '2026-02-04', 'RELATIONSHIP', '친한 친구들과 삼삼오오 모여 이야기하는 것을 즐김.', '2026-02-04 16:30:00', '2026-02-04 16:30:00'),
(1, 6, '2026-02-05', 'HEALTH', '컨디션이 좋아 보이며 체육 활동에 적극적으로 참여함.', '2026-02-05 16:30:00', '2026-02-05 16:30:00'),
(1, 6, '2026-02-06', 'INCIDENT', '필통 속 연필을 깎다가 손에 흑연이 많이 묻음.', '2026-02-06 16:30:00', '2026-02-06 16:30:00'),

-- ==========================================
-- [Student 7] 여: 수줍음, 그림 그리기, 동물 사랑
-- ==========================================
(1, 7, '2026-02-02', 'STUDY', '발표를 시키면 얼굴이 빨개지지만 정답을 잘 맞힘.', '2026-02-02 16:30:00', '2026-02-02 16:30:00'),
(1, 7, '2026-02-03', 'LIFE', '쉬는 시간에 칠판 지우개를 털어오는 등 봉사정신이 있음.', '2026-02-03 16:30:00', '2026-02-03 16:30:00'),
(1, 7, '2026-02-04', 'RELATIONSHIP', '친구가 없어서 혼자 있는 전학생을 잘 챙겨줌.', '2026-02-04 16:30:00', '2026-02-04 16:30:00'),
(1, 7, '2026-02-05', 'HEALTH', '급식에 나온 매운 음식을 먹고 속이 쓰리다고 함.', '2026-02-05 16:30:00', '2026-02-05 16:30:00'),
(1, 7, '2026-02-06', 'INCIDENT', '운동장에서 넘어졌으나 울지 않고 씩씩하게 일어남.', '2026-02-06 16:30:00', '2026-02-06 16:30:00'),

-- ==========================================
-- [Student 8] 여: 활발, 걸크러쉬, 체육 부장
-- ==========================================
(1, 8, '2026-02-02', 'STUDY', '수학보다는 예체능 과목 시간에 눈이 더 초롱초롱함.', '2026-02-02 16:30:00', '2026-02-02 16:30:00'),
(1, 8, '2026-02-03', 'LIFE', '목소리가 커서 복도에서는 조용히 말하도록 지도함.', '2026-02-03 16:30:00', '2026-02-03 16:30:00'),
(1, 8, '2026-02-04', 'RELATIONSHIP', '남학생들과도 스스럼없이 어울리며 피구를 주도함.', '2026-02-04 16:30:00', '2026-02-04 16:30:00'),
(1, 8, '2026-02-05', 'HEALTH', '달리기 기록 측정 후 다리에 쥐가 나서 휴식을 취함.', '2026-02-05 16:30:00', '2026-02-05 16:30:00'),
(1, 8, '2026-02-06', 'INCIDENT', '친구의 실수로 옷에 물이 튀어 잠시 언성을 높임.', '2026-02-06 16:30:00', '2026-02-06 16:30:00'),

-- ==========================================
-- [Student 9] 여: 다정함, 선생님 바라기, 만들기
-- ==========================================
(1, 9, '2026-02-02', 'STUDY', '미술 시간에 색종이 접기를 할 때 소근육 발달이 잘 되어 보임.', '2026-02-02 16:30:00', '2026-02-02 16:30:00'),
(1, 9, '2026-02-03', 'LIFE', '선생님에게 사탕이나 직접 쓴 편지를 자주 건네줌.', '2026-02-03 16:30:00', '2026-02-03 16:30:00'),
(1, 9, '2026-02-04', 'RELATIONSHIP', '친구가 울 때 휴지를 챙겨주며 가장 먼저 위로해 줌.', '2026-02-04 16:30:00', '2026-02-04 16:30:00'),
(1, 9, '2026-02-05', 'HEALTH', '감기 기운으로 마스크를 착용하고 등교함.', '2026-02-05 16:30:00', '2026-02-05 16:30:00'),
(1, 9, '2026-02-06', 'INCIDENT', '아끼는 머리핀을 잃어버려 같이 찾아주었음.', '2026-02-06 16:30:00', '2026-02-06 16:30:00'),

-- ==========================================
-- [Student 10] 여: 똑순이, 발표왕, 호불호 확실
-- ==========================================
(1, 10, '2026-02-02', 'STUDY', '자신의 주장을 논리적으로 펼치며 토론 수업에 강함.', '2026-02-02 16:30:00', '2026-02-02 16:30:00'),
(1, 10, '2026-02-03', 'LIFE', '급식 메뉴에 따라 식사량의 편차가 조금 큰 편임.', '2026-02-03 16:30:00', '2026-02-03 16:30:00'),
(1, 10, '2026-02-04', 'RELATIONSHIP', '약속을 지키지 않는 친구에게 따끔하게 충고함.', '2026-02-04 16:30:00', '2026-02-04 16:30:00'),
(1, 10, '2026-02-05', 'HEALTH', '손 씻기 등 개인 위생 관리가 아주 철저함.', '2026-02-05 16:30:00', '2026-02-05 16:30:00'),
(1, 10, '2026-02-06', 'INCIDENT', '가위질을 하다가 손가락을 살짝 긁혀 밴드를 붙여줌.', '2026-02-06 16:30:00', '2026-02-06 16:30:00');

INSERT INTO class_schedule
(classroom_id, student_id, created_by, category, date, start_time, end_time, title, content, deleted_at, version, created_at, updated_at)
VALUES

-- =============================================
-- 1주차 (1월 20일 ~ 1월 23일)
-- =============================================

-- 1월 20일 (화) : 강하준 상담
(1, NULL, 21, 'WORK', '2026-01-20', '08:30:00', '08:50:00', '아침 조회', '가정통신문 배부 및 건강 상태 확인', NULL, 1, NOW(), NOW()),
(1, NULL, 21, 'CLASS', '2026-01-20', '09:00:00', '09:40:00', '1교시 국어', '겨울 방학 동안 있었던 일 말하기', NULL, 1, NOW(), NOW()),
(1, NULL, 21, 'CLASS', '2026-01-20', '10:00:00', '10:40:00', '2교시 수학', '덧셈과 뺄셈 복습하기', NULL, 1, NOW(), NOW()),
(1, NULL, 21, 'WORK', '2026-01-20', '12:00:00', '13:00:00', '점심 급식 지도', '식사 예절 교육', NULL, 1, NOW(), NOW()),
(1, 1, 21, 'COUNSELING', '2026-01-20', '16:00:00', '16:40:00', '강하준 학부모 상담', '1학기 교우 관계 및 과학 분야 흥미도 상담', NULL, 1, NOW(), NOW()),

-- 1월 21일 (수) : 박시우 상담
(1, NULL, 21, 'WORK', '2026-01-21', '08:30:00', '08:50:00', '아침 독서 시간', '각자 가져온 동화책 읽기', NULL, 1, NOW(), NOW()),
(1, NULL, 21, 'CLASS', '2026-01-21', '09:00:00', '09:40:00', '1교시 체육', '강당에서 줄넘기 연습', NULL, 1, NOW(), NOW()),
(1, NULL, 21, 'CLASS', '2026-01-21', '10:00:00', '10:40:00', '2교시 즐거운 생활', '리코더 운지법 익히기', NULL, 1, NOW(), NOW()),
(1, NULL, 21, 'EVENT', '2026-01-21', '13:00:00', '14:00:00', '소방 대피 훈련', '운동장 집결 및 소화기 사용법 교육', NULL, 1, NOW(), NOW()),
(1, 2, 21, 'COUNSELING', '2026-01-21', '16:00:00', '16:40:00', '박시우 학부모 상담', '체육 활동 참여도 및 수업 집중력 상담', NULL, 1, NOW(), NOW()),

-- 1월 22일 (목) : 서유준 상담
(1, NULL, 21, 'WORK', '2026-01-22', '08:30:00', '08:50:00', '아침 조회', '오늘의 급식 안내', NULL, 1, NOW(), NOW()),
(1, NULL, 21, 'CLASS', '2026-01-22', '09:00:00', '09:40:00', '1교시 수학', '여러 가지 모양 찾아보기', NULL, 1, NOW(), NOW()),
(1, NULL, 21, 'CLASS', '2026-01-22', '10:00:00', '10:40:00', '2교시 슬기로운 생활', '우리 동네 탐방 계획 세우기', NULL, 1, NOW(), NOW()),
(1, NULL, 21, 'WORK', '2026-01-22', '15:00:00', '16:00:00', '교직원 회의', '다음 달 현장학습 장소 선정 논의', NULL, 1, NOW(), NOW()),
(1, 3, 21, 'COUNSELING', '2026-01-22', '16:00:00', '16:40:00', '서유준 학부모 상담', '창의적 체험 활동 및 교우 관계 상담', NULL, 1, NOW(), NOW()),

-- 1월 23일 (금) : 윤도윤 상담
(1, NULL, 21, 'WORK', '2026-01-23', '08:30:00', '08:50:00', '주말 안전 교육', '빙판길 조심하기', NULL, 1, NOW(), NOW()),
(1, NULL, 21, 'CLASS', '2026-01-23', '09:00:00', '09:40:00', '1교시 미술', '겨울 풍경 그리기', NULL, 1, NOW(), NOW()),
(1, NULL, 21, 'CLASS', '2026-01-23', '10:00:00', '10:40:00', '2교시 미술', '작품 발표 및 감상', NULL, 1, NOW(), NOW()),
(1, NULL, 21, 'EVENT', '2026-01-23', '14:00:00', '15:00:00', '대청소', '교실 바닥 왁스칠 및 창문 닦기', NULL, 1, NOW(), NOW()),
(1, 4, 21, 'COUNSELING', '2026-01-23', '16:00:00', '16:40:00', '윤도윤 학부모 상담', '태권도 특기 적성 및 예절 교육 상담', NULL, 1, NOW(), NOW()),


-- =============================================
-- 2주차 (1월 26일 ~ 1월 30일)
-- =============================================

-- 1월 26일 (월) : 최서준 상담
(1, NULL, 21, 'WORK', '2026-01-26', '08:30:00', '08:50:00', '아침 조회', '한 주 계획 세우기', NULL, 1, NOW(), NOW()),
(1, NULL, 21, 'CLASS', '2026-01-26', '09:00:00', '09:40:00', '1교시 국어', '바른 자세로 글씨 쓰기', NULL, 1, NOW(), NOW()),
(1, NULL, 21, 'CLASS', '2026-01-26', '10:00:00', '10:40:00', '2교시 수학', '50까지의 수 세기', NULL, 1, NOW(), NOW()),
(1, 5, 21, 'COUNSELING', '2026-01-26', '16:00:00', '16:40:00', '최서준 학부모 상담', '학업 성취도 및 독서 습관 상담', NULL, 1, NOW(), NOW()),

-- 1월 27일 (화) : 김아윤 상담
(1, NULL, 21, 'WORK', '2026-01-27', '08:30:00', '08:50:00', '아침 조회', '준비물 검사', NULL, 1, NOW(), NOW()),
(1, NULL, 21, 'CLASS', '2026-01-27', '09:00:00', '09:40:00', '1교시 음악', '동요 부르기 (반달)', NULL, 1, NOW(), NOW()),
(1, NULL, 21, 'CLASS', '2026-01-27', '10:00:00', '10:40:00', '2교시 국어', '자신의 생각 발표하기', NULL, 1, NOW(), NOW()),
(1, 6, 21, 'COUNSELING', '2026-01-27', '16:00:00', '16:40:00', '김아윤 학부모 상담', '예술적 재능 및 감수성 발달 상담', NULL, 1, NOW(), NOW()),

-- 1월 28일 (수) : 송이서 상담
(1, NULL, 21, 'WORK', '2026-01-28', '08:30:00', '08:50:00', '아침 독서', '위인전 읽기', NULL, 1, NOW(), NOW()),
(1, NULL, 21, 'CLASS', '2026-01-28', '09:00:00', '09:40:00', '1교시 바른 생활', '질서 지키기', NULL, 1, NOW(), NOW()),
(1, NULL, 21, 'EVENT', '2026-01-28', '13:00:00', '14:30:00', '1월 생일 파티', '1월 생일자 축하 및 다과회', NULL, 1, NOW(), NOW()),
(1, 7, 21, 'COUNSELING', '2026-01-28', '16:00:00', '16:40:00', '송이서 학부모 상담', '교우 관계 리더십 및 장기 자랑 준비 상담', NULL, 1, NOW(), NOW()),

-- 1월 29일 (목) : 오서아 상담
(1, NULL, 21, 'WORK', '2026-01-29', '08:30:00', '08:50:00', '아침 조회', '손 씻기 위생 교육', NULL, 1, NOW(), NOW()),
(1, NULL, 21, 'CLASS', '2026-01-29', '09:00:00', '09:40:00', '1교시 수학', '시계 보기 (정각)', NULL, 1, NOW(), NOW()),
(1, NULL, 21, 'CLASS', '2026-01-29', '10:00:00', '10:40:00', '2교시 체육', '피구 게임', NULL, 1, NOW(), NOW()),
(1, 8, 21, 'COUNSELING', '2026-01-29', '16:00:00', '16:40:00', '오서아 학부모 상담', '디지털 기기 사용 습관 및 교우 관계 상담', NULL, 1, NOW(), NOW()),

-- 1월 30일 (금) : 이하윤 상담
(1, NULL, 21, 'WORK', '2026-01-30', '08:30:00', '08:50:00', '주말 안전 교육', '낯선 사람 따라가지 않기', NULL, 1, NOW(), NOW()),
(1, NULL, 21, 'CLASS', '2026-01-30', '09:00:00', '09:40:00', '1교시 미술', '종이 접기', NULL, 1, NOW(), NOW()),
(1, NULL, 21, 'WORK', '2026-01-30', '15:00:00', '16:00:00', '행정 업무', '생활기록부 기초 자료 입력', NULL, 1, NOW(), NOW()),
(1, 9, 21, 'COUNSELING', '2026-01-30', '16:00:00', '16:40:00', '이하윤 학부모 상담', '미술 활동 참여도 및 식습관 상담', NULL, 1, NOW(), NOW()),


-- =============================================
-- 3주차 (2월 2일 ~ 2월 6일)
-- =============================================

-- 2월 2일 (월) : 한지안 상담 (마지막 학생)
(1, NULL, 21, 'WORK', '2026-02-02', '08:30:00', '08:50:00', '아침 조회', '2월 학습 목표 안내', NULL, 1, NOW(), NOW()),
(1, NULL, 21, 'CLASS', '2026-02-02', '09:00:00', '09:40:00', '1교시 국어', '책 소개하기', NULL, 1, NOW(), NOW()),
(1, NULL, 21, 'CLASS', '2026-02-02', '10:00:00', '10:40:00', '2교시 수학', '100까지의 수', NULL, 1, NOW(), NOW()),
(1, 10, 21, 'COUNSELING', '2026-02-02', '16:00:00', '16:40:00', '한지안 학부모 상담', '독서 활동 심화 및 리더십 상담', NULL, 1, NOW(), NOW()),

-- 2월 3일 (화)
(1, NULL, 21, 'WORK', '2026-02-03', '08:30:00', '08:50:00', '아침 독서', '과학 도서 읽기', NULL, 1, NOW(), NOW()),
(1, NULL, 21, 'CLASS', '2026-02-03', '09:00:00', '09:40:00', '1교시 슬기로운 생활', '겨울철 놀이 알아보기', NULL, 1, NOW(), NOW()),
(1, NULL, 21, 'CLASS', '2026-02-03', '10:00:00', '10:40:00', '2교시 즐거운 생활', '눈사람 만들기 (찰흙)', NULL, 1, NOW(), NOW()),
(1, NULL, 21, 'WORK', '2026-02-03', '14:00:00', '15:00:00', '교재 연구', '새 학기 교과서 검토', NULL, 1, NOW(), NOW()),

-- 2월 4일 (수)
(1, NULL, 21, 'WORK', '2026-02-04', '08:30:00', '08:50:00', '아침 조회', '실내 정숙 교육', NULL, 1, NOW(), NOW()),
(1, NULL, 21, 'CLASS', '2026-02-04', '09:00:00', '09:40:00', '1교시 국어', '친구 칭찬하기', NULL, 1, NOW(), NOW()),
(1, NULL, 21, 'EVENT', '2026-02-04', '13:00:00', '14:00:00', '보건 교육', '올바른 양치질 방법 배우기', NULL, 1, NOW(), NOW()),

-- 2월 5일 (목)
(1, NULL, 21, 'WORK', '2026-02-05', '08:30:00', '08:50:00', '아침 조회', '분리수거 교육', NULL, 1, NOW(), NOW()),
(1, NULL, 21, 'CLASS', '2026-02-05', '09:00:00', '09:40:00', '1교시 수학', '규칙 찾기', NULL, 1, NOW(), NOW()),
(1, NULL, 21, 'CLASS', '2026-02-05', '10:00:00', '10:40:00', '2교시 창의적 체험', '나만의 캐릭터 그리기', NULL, 1, NOW(), NOW()),

-- 2월 6일 (금)
(1, NULL, 21, 'WORK', '2026-02-06', '08:30:00', '08:50:00', '주말 안전 교육', '교통 안전 수칙', NULL, 1, NOW(), NOW()),
(1, NULL, 21, 'CLASS', '2026-02-06', '09:00:00', '09:40:00', '1교시 체육', '훌라후프 돌리기', NULL, 1, NOW(), NOW()),
(1, NULL, 21, 'WORK', '2026-02-06', '15:00:00', '16:00:00', '학급 환경 미화', '게시판 정리', NULL, 1, NOW(), NOW()),


-- =============================================
-- 4주차 (2월 9일 제외 ~ 2월 13일)
-- =============================================

-- 2월 9일 (월) : 제외

-- 2월 10일 (화)
(1, NULL, 21, 'WORK', '2026-02-10', '08:30:00', '08:50:00', '아침 조회', '연휴 후 건강 확인', NULL, 1, NOW(), NOW()),
(1, NULL, 21, 'CLASS', '2026-02-10', '09:00:00', '09:40:00', '1교시 국어', '겪은 일 글쓰기', NULL, 1, NOW(), NOW()),
(1, NULL, 21, 'CLASS', '2026-02-10', '10:00:00', '10:40:00', '2교시 수학', '덧셈과 뺄셈의 관계', NULL, 1, NOW(), NOW()),
(1, NULL, 21, 'WORK', '2026-02-10', '15:30:00', '16:30:00', '동아리 지도', '종이접기 부서 지도', NULL, 1, NOW(), NOW()),

-- 2월 11일 (수)
(1, NULL, 21, 'WORK', '2026-02-11', '08:30:00', '08:50:00', '아침 독서', '도서관 이용하기', NULL, 1, NOW(), NOW()),
(1, NULL, 21, 'CLASS', '2026-02-11', '09:00:00', '09:40:00', '1교시 통합 교과', '우리나라의 상징', NULL, 1, NOW(), NOW()),
(1, NULL, 21, 'CLASS', '2026-02-11', '10:00:00', '10:40:00', '2교시 음악', '전래 동요 배우기', NULL, 1, NOW(), NOW()),
(1, NULL, 21, 'EVENT', '2026-02-11', '13:00:00', '14:00:00', '정보 통신 윤리 교육', '올바른 스마트폰 사용법', NULL, 1, NOW(), NOW()),

-- 2월 12일 (목)
(1, NULL, 21, 'WORK', '2026-02-12', '08:30:00', '08:50:00', '아침 조회', '급식실 예절 지키기', NULL, 1, NOW(), NOW()),
(1, NULL, 21, 'CLASS', '2026-02-12', '09:00:00', '09:40:00', '1교시 수학', '문제 해결하기', NULL, 1, NOW(), NOW()),
(1, NULL, 21, 'CLASS', '2026-02-12', '10:00:00', '10:40:00', '2교시 미술', '찰흙으로 만들기', NULL, 1, NOW(), NOW()),

-- 2월 13일 (금)
(1, NULL, 21, 'WORK', '2026-02-13', '08:30:00', '08:50:00', '주말 안전 교육', '실종 유괴 예방 교육', NULL, 1, NOW(), NOW()),
(1, NULL, 21, 'CLASS', '2026-02-13', '09:00:00', '09:40:00', '1교시 체육', '협동 놀이', NULL, 1, NOW(), NOW()),
(1, NULL, 21, 'WORK', '2026-02-13', '15:00:00', '16:00:00', '주간 업무 마감', '차주 주간 학습 안내 작성', NULL, 1, NOW(), NOW());

INSERT INTO diary (student_id, classroom_id, content, written_date, mood, ai_emotion, ai_analysis, ondo, created_at, updated_at) VALUES
(4, 1, '오늘 급식에 치킨이 나왔다! 짝꿍이랑 같이 먹어서 더 맛있고 신나는 하루였다.', '2026-02-06', 'HAPPY', 'HAPPY', '즐거운 식사 시간과 원만한 교우 관계가 드러납니다. 친구와의 긍정적인 경험을 구체적으로 물어보며 공감해주세요.', 80.0, NOW(), NOW()),

(5, 1, '발표 시간에 선생님께 칭찬을 받았다. 가슴이 콩닥콩닥했지만 정말 뿌듯했다.', '2026-02-06', 'HAPPY', 'HAPPY', '학생이 학교 생활에서 큰 성취감을 느꼈습니다. 자신감을 계속 가질 수 있도록 발표의 좋았던 점을 다시 한번 언급해주시면 효과적입니다.', 83.0, NOW(), NOW()),

(6, 1, '놀이터에서 그네를 높이 탔다. 하늘에 닿을 것 같아서 기분이 최고로 좋았다.', '2026-02-06', 'HAPPY', 'HAPPY', '신체 활동을 통해 스트레스를 해소하고 즐거움을 느꼈습니다. 아이의 활기찬 에너지를 칭찬해주고 안전하게 놀 수 있도록 격려해주세요.', 75.0, NOW(), NOW()),

(7, 1, '하준이한테 고백했다 차였다. 너무 슬프고 눈물이 난다.', '2026-02-06', 'SAD', 'SAD', '이성 친구 문제로 인한 상실감이 큽니다. 섣부른 조언보다는 아이의 슬픈 감정을 충분히 인정해주고, 마음이 진정될 때까지 따뜻하게 위로해주는 것이 필요합니다.', 5.0, NOW(), NOW());

INSERT INTO class_schedule
(classroom_id, student_id, created_by, category, date, start_time, end_time, title, content, deleted_at, version, created_at, updated_at)
VALUES
(1, 7, 21, 'COUNSELING', '2026-02-06', '16:00:00', '16:40:00', '송이서 학부모 상담', '방송댄스 흥미도 및 진로(아이돌) 관련 상담', NULL, 1, NOW(), NOW());