# 🌡️ 온도.

![온도 타이틀](/images/타이틀.png)

---

## 📅 프로젝트 기간

- **개발 기간** : 2026.01.12 ~ 2026.02.08 **(4주)**
- **개발 인원** : 6명

---

## 💡 기획 의도: '적자생존(跡字生存)', 적어야 살아남는 교사들

> **"아이들을 사랑해서 선생님이 되었는데, 하루의 절반은 모니터 앞에서 타이핑만 하고 있습니다."**

대한민국 초등교사들 사이에서는 '**적자생존**'이라는 말이 환경에 적응하는 것이 아닌, "**적어야 생존한다**"는 자조적인 의미로 통용되고 있습니다.

- **Pain Point (문제점)**
  - **과도한 기록 업무:** 생활기록부, 행동발달특기사항, 관찰 일지, 상담 기록 등 교사가 작성하고 관리해야 할 데이터가 너무 많습니다.

  - **데이터의 파편화:** 손글씨 메모, 여러 파일, 머릿속 기억 등으로 기록이 분산되어 있어, 정작 필요할 때(나이스 입력 등) 데이터를 찾고 정리하는 데 막대한 시간이 소요됩니다.

  - **행정 시스템의 한계:** 기존 교육행정정보시스템(NEIS)은 입력 과정이 번거롭고 직관적이지 않아 교사들의 피로도를 가중시킵니다.

- **Solution (해결책)**
  - 흩어진 기록을 한곳에 모으고(통합), AI를 활용해 기록을 자동화/분석하여 교사를 행정 업무로부터 해방시키고 **교육의 본질인 '학생 케어'에 집중**할 수 있도록 돕습니다.

---

## 📹 발표 영상

### 🔗 https://youtu.be/JS7i1NfuE_0?si=NddU5HwDtV4VPU0t

---

## ✨ 주요 기능

### 학생

- **하루일기 작성 (객관식 / 주관식)**
  ![학생](images/학생.gif)

### 학부모

![학부모](images/학부모.gif)

|                   알림장                   |                   시간표                   |
| :----------------------------------------: | :----------------------------------------: |
| ![학부모_알림장](images/학부모_알림장.gif) | ![학부모_시간표](images/학부모_시간표.png) |

### 학부모 - 화상 상담 관련

|             상담 일정 확인 및 입장             |
| :--------------------------------------------: |
| ![학부모_상담일정](images/학부모_상담일정.png) |

|                    상담 AI 기록                    |
| :------------------------------------------------: |
| ![학부모_상담AI기록](images/학부모_상담AI기록.png) |

|                    AI 상담 요약                    |
| :------------------------------------------------: |
| ![학부모_AI상담요약](images/학부모_AI상담요약.png) |

### 교사 - 상담일정생성 & 상담 입장

![교사상담](images/교사상담.gif)

### 교사 - 상담 중

|                 학생기본정보 제공                  |                  AI 추천 상담 포인트 제공                  |
| :------------------------------------------------: | :--------------------------------------------------------: |
| ![교사_상담학생정보](images/교사_상담학생정보.png) | ![교사_AI추천상담포인트](images/교사_AI추천상담포인트.png) |

### 교사 - 상담 후

|               상담내용제공 - 발화자 구분               |          상담내용분석 후 4개 분야로 정리           |              AI활용 상담일지초안 생성              |
| :----------------------------------------------------: | :------------------------------------------------: | :------------------------------------------------: |
| ![교사_상담내용텍스트](images/교사_상담내용텍스트.png) | ![교사_상담내용분석](images/교사_상담내용분석.png) | ![교사_상담일지초안](images/교사_상담일지초안.png) |

### 교사 - 하루일기 OCR

|            학생 손글씨파일 업로드            |             OCR 분석 후 등록             |
| :------------------------------------------: | :--------------------------------------: |
| ![교사_OCR업로드](images/교사_OCR업로드.png) | ![교사_OCR분석](images/교사_OCR분석.png) |

### 교사 - 하루일기

|                 학생 하루일기 확인                 |                  AI 심리분석결과 제공                  |
| :------------------------------------------------: | :----------------------------------------------------: |
| ![교사_하루일기확인](images/교사_하루일기확인.png) | ![교사_AI심리분석결과](images/교사_AI심리분석결과.png) |

### 교사 - 하루일기 AI 분석 기반 오늘의 집중 케어

|          카드 앞면 - 학생별 감정 온도          |         카드 뒷면 - AI 마음 분석 제공          |
| :--------------------------------------------: | :--------------------------------------------: |
| ![교사_학생카드앞](images/교사_학생카드앞.png) | ![교사_학생카드뒤](images/교사_학생카드뒤.png) |

---

## 🛠️ 기술 스택

### Back-end

<img src="https://img.shields.io/badge/Java%2021-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white">
<img src="https://img.shields.io/badge/Spring%20Boot%203.5.9-6DB33F?style=for-the-badge&logo=springboot&logoColor=white">
<img src="https://img.shields.io/badge/Gradle-02303A?style=for-the-badge&logo=gradle&logoColor=white">

<img src="https://img.shields.io/badge/Spring%20Security-6DB33F?style=for-the-badge&logo=springsecurity&logoColor=white">
<img src="https://img.shields.io/badge/JWT-black?style=for-the-badge&logo=JSON%20web%20tokens"> <img src="https://img.shields.io/badge/Gmail-D14836?style=for-the-badge&logo=gmail&logoColor=white">

<img src="https://img.shields.io/badge/Spring%20JPA-6DB33F?style=for-the-badge&logo=spring&logoColor=white">
<img src="https://img.shields.io/badge/MySQL-4479A1?style=for-the-badge&logo=mysql&logoColor=white">
<img src="https://img.shields.io/badge/Redis-DC382D?style=for-the-badge&logo=redis&logoColor=white">

### Front-end

<img src="https://img.shields.io/badge/React-61DAFB?style=for-the-badge&logo=react&logoColor=black"> <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white"> <img src="https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white">
<img src="https://img.shields.io/badge/Zustand-443E38?style=for-the-badge&logo=react&logoColor=white"> <img src="https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white"> <img src="https://img.shields.io/badge/Axios-5A29E4?style=for-the-badge&logo=axios&logoColor=white">

### Common

<img src="https://img.shields.io/badge/LiveKit-0052FF?style=for-the-badge&logo=livekit&logoColor=white">

### Infra

<img src="https://img.shields.io/badge/Amazon%20EC2-FF9900?style=for-the-badge&logo=amazonec2&logoColor=white"> 
<img src="https://img.shields.io/badge/Amazon%20RDS-527FFF?style=for-the-badge&logo=amazonrds&logoColor=white">
<img src="https://img.shields.io/badge/Amazon%20S3-569A31?style=for-the-badge&logo=amazons3&logoColor=white">
<img src="https://img.shields.io/badge/Nginx-009639?style=for-the-badge&logo=nginx&logoColor=white">

<img src="https://img.shields.io/badge/Jenkins-D24939?style=for-the-badge&logo=jenkins&logoColor=white"> 
<img src="https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white">

### AI

<img src="https://img.shields.io/badge/Google%20STT-4285F4?style=for-the-badge&logo=googlecloud&logoColor=white">
<img src="https://img.shields.io/badge/OCR-FF6F00?style=for-the-badge&logo=scan&logoColor=white">
<img src="https://img.shields.io/badge/OpenAI-412991?style=for-the-badge&logo=openai&logoColor=white">

### Tools

<img src="https://img.shields.io/badge/Swagger-85EA2D?style=for-the-badge&logo=swagger&logoColor=black">
<img src="https://img.shields.io/badge/Postman-FF6C37?style=for-the-badge&logo=postman&logoColor=white">
<img src="https://img.shields.io/badge/Notion-000000?style=for-the-badge&logo=notion&logoColor=white">
<img src="https://img.shields.io/badge/GitLab-FC6D26?style=for-the-badge&logo=gitlab&logoColor=white">

---

## 🌐 시스템 아키텍처

![시스템 아키텍처](/images/architecture.png)

---

## 💾 ERD

![ERD](/images/erd.png)

---

## 📂 프로젝트 폴더 구조

<details>
  <summary>Back-end</summary>
  
    📦back
    ├── 📂java
    │   └── 📂com.ondo.ondoback
    │       ├── 📂_global
    │       │   ├── 📂common
    │       │   │   ├── 📂constant
    │       │   │   │   ├── 📜ApiPath.java
    │       │   │   │   ├── 📜CommonErrorMessage.java
    │       │   │   │   └── 📜ExpiredTime.java
    │       │   │   ├── 📂entity
    │       │   │   │   ├── 📜BaseIdEntity.java
    │       │   │   │   └── 📜BaseTimeEntity.java
    │       │   │   └── 📂util
    │       │   │       ├── 📜CookieUtil.java
    │       │   │       ├── 📜ResponseUtil.java
    │       │   │       └── 📜S3Uploader.java
    │       │   ├── 📂config
    │       │   │   ├── 📜GcsConfig.java
    │       │   │   ├── 📜GoogleCloudConfig.java
    │       │   │   ├── 📜JpaConfig.java
    │       │   │   ├── 📜OpenApiConfig.java
    │       │   │   ├── 📜PasswordEncoderConfig.java
    │       │   │   ├── 📜RedisConfig.java
    │       │   │   ├── 📜RestTemplateConfig.java
    │       │   │   ├── 📜S3Config.java
    │       │   │   ├── 📜SecurityConfig.java
    │       │   │   └── 📜WebMvcConfig.java
    │       │   ├── 📂exception
    │       │   │   ├── 📜BadRequestException.java
    │       │   │   ├── 📜ConflictException.java
    │       │   │   ├── 📜ForbiddenException.java
    │       │   │   ├── 📜GlobalExceptionHandler.java
    │       │   │   ├── 📜NotFoundException.java
    │       │   │   └── 📜UnauthorizedException.java
    │       │   ├── 📂validation
    │       │   │   ├── 📜AlphaNumericSpecialCharOnly.java
    │       │   │   ├── 📜AlphaNumericSpecialCharValidator.java
    │       │   │   ├── 📜PasswordComplexity.java
    │       │   │   ├── 📜PasswordComplexityValidator.java
    │       │   │   ├── 📜Username.java
    │       │   │   └── 📜UsernameValidator.java
    │       │   └── 📜ApiResponse.java
    │       ├── 📂auth
    │       │   ├── 📂controller
    │       │   │   ├── 📜AuthController.java
    │       │   │   └── 📜ReissueController.java
    │       │   ├── 📂domain
    │       │   │   ├── 📜Auth.java
    │       │   │   └── 📜AuthProvider.java
    │       │   ├── 📂dto
    │       │   │   ├── 📂request
    │       │   │   │   └── 📜LoginRequest.java
    │       │   │   ├── 📂response
    │       │   │   │   ├── 📜CheckReissueResponse.java
    │       │   │   │   ├── 📜LoginResponse.java
    │       │   │   │   └── 📜ReissueResponse.java
    │       │   │   └── 📜CustomUserDetails.java
    │       │   ├── 📂jwt
    │       │   │   ├── 📜JwtFilter.java
    │       │   │   └── 📜JwtUtil.java
    │       │   ├── 📂repository
    │       │   │   ├── 📜AccessTokenRepository.java
    │       │   │   ├── 📜AccessTokenRepositoryRedis.java
    │       │   │   ├── 📜AuthRepository.java
    │       │   │   ├── 📜RefreshTokenRepository.java
    │       │   │   └── 📜RefreshTokenRepositoryRedis.java
    │       │   └── 📂service
    │       │       ├── 📜AuthService.java
    │       │       ├── 📜AuthServiceImpl.java
    │       │       ├── 📜CustomUserDetailsService.java
    │       │       ├── 📜ReissueService.java
    │       │       └── 📜ReissueServiceImpl.java
    │       ├── 📂classSchedule
    │       │   ├── 📂controller
    │       │   │   └── 📜ClassScheduleController.java
    │       │   ├── 📂domain
    │       │   │   ├── 📂enums
    │       │   │   │   └── 📜ScheduleCategory.java
    │       │   │   └── 📜ClassSchedule.java
    │       │   ├── 📂dto
    │       │   │   ├── 📂request
    │       │   │   │   ├── 📜ClassScheduleCreateRequest.java
    │       │   │   │   └── 📜ClassScheduleUpdateRequest.java
    │       │   │   └── 📂response
    │       │   │       └── 📜ClassScheduleResponse.java
    │       │   ├── 📂repository
    │       │   │   └── 📜ClassScheduleRepository.java
    │       │   └── 📂service
    │       │       ├── 📜ClassScheduleService.java
    │       │       └── 📜ClassScheduleServiceImpl.java
    │       ├── 📂classroom
    │       │   ├── 📂controller
    │       │   │   └── 📜ClassroomController.java
    │       │   ├── 📂domain
    │       │   │   └── 📜Classroom.java
    │       │   ├── 📂dto
    │       │   │   ├── 📂request
    │       │   │   │   └── 📜CreateClassRequest.java
    │       │   │   └── 📂response
    │       │   │       ├── 📜ClassroomResponse.java
    │       │   │       ├── 📜OndoStudentResponse.java
    │       │   │       └── 📜SimpleStudentResponse.java
    │       │   ├── 📂repository
    │       │   │   └── 📜ClassroomRepository.java
    │       │   └── 📂service
    │       │       ├── 📜ClassroomService.java
    │       │       └── 📜ClassroomServiceImpl.java
    │       ├── 📂dashboard
    │       │   ├── 📂controller
    │       │   │   └── 📜DashboardController.java
    │       │   ├── 📂dto
    │       │   │   └── 📂response
    │       │   │       ├── 📜ParentDashboardResponse.java
    │       │   │       ├── 📜StudentDashboardResponse.java
    │       │   │       └── 📜TeacherDashboardResponse.java
    │       │   └── 📂service
    │       │       ├── 📜DashboardService.java
    │       │       └── 📜DashboardServiceImpl.java
    │       ├── 📂diary
    │       │   ├── 📂controller
    │       │   │   └── 📜DiaryController.java
    │       │   ├── 📂domain
    │       │   │   ├── 📜Diary.java
    │       │   │   └── 📜Mood.java
    │       │   ├── 📂dto
    │       │   │   ├── 📂request
    │       │   │   │   └── 📜CreateDiaryRequest.java
    │       │   │   └── 📂response
    │       │   │       └── 📜DiaryResponse.java
    │       │   ├── 📂repository
    │       │   │   └── 📜DiaryRepository.java
    │       │   └── 📂service
    │       │       ├── 📜AiEmotionService.java
    │       │       ├── 📜DiaryService.java
    │       │       └── 📜DiaryServiceImpl.java
    │       ├── 📂familyRelation
    │       │   ├── 📂controller
    │       │   │   └── 📜FamilyRelationController.java
    │       │   ├── 📂domain
    │       │   │   └── 📜FamilyRelation.java
    │       │   ├── 📂dto
    │       │   │   ├── 📂request
    │       │   │   │   └── 📜FamilyRelationRequest.java
    │       │   │   └── 📂response
    │       │   │       ├── 📜ChildrenResponse.java
    │       │   │       └── 📜FamilyRelationResponse.java
    │       │   ├── 📂repository
    │       │   │   └── 📜FamilyRelationRepository.java
    │       │   └── 📂service
    │       │       ├── 📜FamilyRelationService.java
    │       │       └── 📜FamilyRelationServiceImpl.java
    │       ├── 📂meeting
    │       │   ├── 📂controller
    │       │   │   ├── 📜MeetingContentController.java
    │       │   │   ├── 📜MeetingController.java
    │       │   │   └── 📜MeetingScheduleController.java
    │       │   ├── 📂domain
    │       │   │   ├── 📂enums
    │       │   │   │   ├── 📜MeetingCategory.java
    │       │   │   │   └── 📜MeetingType.java
    │       │   │   ├── 📜Meeting.java
    │       │   │   ├── 📜MeetingContent.java
    │       │   │   ├── 📜MeetingLog.java
    │       │   │   ├── 📜MeetingUtterance.java
    │       │   │   └── 📜Schedule.java
    │       │   ├── 📂dto
    │       │   │   ├── 📂request
    │       │   │   │   ├── 📜MeetingContentRequest.java
    │       │   │   │   ├── 📜MeetingLogCreateRequest.java
    │       │   │   │   ├── 📜MeetingLogUpdateRequest.java
    │       │   │   │   ├── 📜MeetingScheduleRequest.java
    │       │   │   │   └── 📜MeetingTokenRequest.java
    │       │   │   ├── 📂response
    │       │   │   │   ├── 📜AiSummaryResponse.java
    │       │   │   │   ├── 📜MeetingContentResponse.java
    │       │   │   │   ├── 📜MeetingLogResponse.java
    │       │   │   │   ├── 📜MeetingResponse.java
    │       │   │   │   ├── 📜MeetingScheduleResponse.java
    │       │   │   │   └── 📜MeetingSttResponse.java
    │       │   │   └── 📜SttUtterance.java
    │       │   ├── 📂repository
    │       │   │   ├── 📜MeetingContentRepository.java
    │       │   │   ├── 📜MeetingLogRepository.java
    │       │   │   ├── 📜MeetingRepository.java
    │       │   │   ├── 📜MeetingScheduleRepository.java
    │       │   │   └── 📜MeetingUtteranceRepository.java
    │       │   └── 📂service
    │       │       ├── 📜AudioConvertService.java
    │       │       ├── 📜AudioConvertServiceImpl.java
    │       │       ├── 📜GcsUploader.java
    │       │       ├── 📜GoogleSttService.java
    │       │       ├── 📜MeetingContentService.java
    │       │       ├── 📜MeetingContentServiceImpl.java
    │       │       ├── 📜MeetingLogService.java
    │       │       ├── 📜MeetingLogServiceImpl.java
    │       │       ├── 📜MeetingScheduleService.java
    │       │       ├── 📜MeetingScheduleServiceImpl.java
    │       │       ├── 📜MeetingService.java
    │       │       ├── 📜MeetingServiceImpl.java
    │       │       ├── 📜MeetingSummaryService.java
    │       │       ├── 📜MeetingSummaryServiceImpl.java
    │       │       ├── 📜MeetingTranscriptService.java
    │       │       ├── 📜SttService.java
    │       │       ├── 📜SttServiceImpl.java
    │       │       └── 📜UtteranceAssembler.java
    │       ├── 📂member
    │       │   ├── 📂controller
    │       │   │   ├── 📜MemberController.java
    │       │   │   ├── 📜RegisterController.java
    │       │   │   └── 📜ResetPasswordController.java
    │       │   ├── 📂domain
    │       │   │   ├── 📜Member.java
    │       │   │   ├── 📜MemberRole.java
    │       │   │   └── 📜MemberStatus.java
    │       │   ├── 📂dto
    │       │   │   ├── 📂request
    │       │   │   │   ├── 📜DeleteMemberRequest.java
    │       │   │   │   ├── 📜EmailVerifyConfirmRequest.java
    │       │   │   │   ├── 📜EmailVerifyRequest.java
    │       │   │   │   ├── 📜ModifyPasswordRequest.java
    │       │   │   │   ├── 📜ModifyUsernameRequest.java
    │       │   │   │   ├── 📜RegisterRequest.java
    │       │   │   │   └── 📜ResetPasswordRequest.java
    │       │   │   └── 📂response
    │       │   │       ├── 📜EmailVerifyConfirmResponse.java
    │       │   │       ├── 📜MemberResponse.java
    │       │   │       ├── 📜MemberRoleResponse.java
    │       │   │       ├── 📜ModifyPasswordResponse.java
    │       │   │       ├── 📜ModifyUsernameResponse.java
    │       │   │       └── 📜RegisterResponse.java
    │       │   ├── 📂repository
    │       │   │   ├── 📜AuthVersionRepository.java
    │       │   │   ├── 📜AuthVersionRepositoryRedis.java
    │       │   │   ├── 📜EmailVerifyRepository.java
    │       │   │   ├── 📜EmailVerifyRepositoryRedis.java
    │       │   │   └── 📜MemberRepository.java
    │       │   └── 📂service
    │       │       ├── 📜MailService.java
    │       │       ├── 📜MailServiceImpl.java
    │       │       ├── 📜MemberService.java
    │       │       └── 📜MemberServiceImpl.java
    │       ├── 📂notice
    │       │   ├── 📂controller
    │       │   │   └── 📜NoticeController.java
    │       │   ├── 📂domain
    │       │   │   └── 📜Notice.java
    │       │   ├── 📂dto
    │       │   │   ├── 📂request
    │       │   │   │   └── 📜NoticeRequest.java
    │       │   │   └── 📂response
    │       │   │       └── 📜NoticeResponse.java
    │       │   ├── 📂repository
    │       │   │   └── 📜NoticeRepository.java
    │       │   └── 📂service
    │       │       ├── 📜NoticeService.java
    │       │       └── 📜NoticeServiceImpl.java
    │       ├── 📂observationLog
    │       │   ├── 📂controller
    │       │   │   └── 📜ObservationLogController.java
    │       │   ├── 📂domain
    │       │   │   ├── 📜ObservationCategory.java
    │       │   │   ├── 📜ObservationLog.java
    │       │   │   └── 📜ObservationLogHistory.java
    │       │   ├── 📂dto
    │       │   │   ├── 📂request
    │       │   │   │   ├── 📜ObservationLogCreateRequest.java
    │       │   │   │   └── 📜ObservationLogUpdateRequest.java
    │       │   │   └── 📂response
    │       │   │       └── 📜ObservationLogResponse.java
    │       │   ├── 📂repository
    │       │   │   └── 📜ObservationLogRepository.java
    │       │   └── 📂service
    │       │       ├── 📜ObservationLogService.java
    │       │       └── 📜ObservationLogServiceImpl.java
    │       ├── 📂ocr
    │       │   ├── 📂config
    │       │   │   └── 📜OcrProperties.java
    │       │   ├── 📂controller
    │       │   │   ├── 📜DiaryDraftController.java
    │       │   │   └── 📜OcrController.java
    │       │   ├── 📂domain
    │       │   │   └── 📜DiaryDraft.java
    │       │   ├── 📂dto
    │       │   │   ├── 📜AnalyzeResponse.java
    │       │   │   ├── 📜BatchAnalyzeResponse.java
    │       │   │   ├── 📜DiaryDraftResponse.java
    │       │   │   ├── 📜InferenceDtos.java
    │       │   │   ├── 📜InferenceResult.java
    │       │   │   ├── 📜OcrDraftPayload.java
    │       │   │   ├── 📜OcrDtos.java
    │       │   │   └── 📜OcrItem.java
    │       │   ├── 📂repository
    │       │   │   └── 📜DiaryDraftRepository.java
    │       │   └── 📂service
    │       │       ├── 📜DiaryDraftService.java
    │       │       ├── 📜DiaryDraftServiceImpl.java
    │       │       ├── 📜GmsChatCompletionClient.java
    │       │       ├── 📜OcrDockerRunner.java
    │       │       ├── 📜OcrFlowService.java
    │       │       └── 📜OcrResultReader.java
    │       ├── 📂selfIntro
    │       │   ├── 📂controller
    │       │   │   └── 📜SelfIntroController.java
    │       │   ├── 📂domain
    │       │   │   ├── 📜SelfIntroAnswer.java
    │       │   │   └── 📜SelfIntroQuestion.java
    │       │   ├── 📂dto
    │       │   │   ├── 📜SelfIntroOrderRequest.java
    │       │   │   ├── 📜SelfIntroQuestionAppendRequest.java
    │       │   │   ├── 📜SelfIntroQuestionCreateRequest.java
    │       │   │   ├── 📜SelfIntroQuestionReplaceRequest.java
    │       │   │   ├── 📜SelfIntroQuestionUpdateRequest.java
    │       │   │   ├── 📜StudentIntroQaResponse.java
    │       │   │   └── 📜StudentIntroSaveRequest.java
    │       │   ├── 📂repository
    │       │   │   ├── 📜SelfIntroAnswerRepository.java
    │       │   │   └── 📜SelfIntroQuestionRepository.java
    │       │   └── 📂service
    │       │       ├── 📜SelfIntroAuthService.java
    │       │       └── 📜SelfIntroService.java
    │       ├── 📂student
    │       │   ├── 📂controller
    │       │   │   └── 📜StudentController.java
    │       │   ├── 📂domain
    │       │   │   ├── 📜BloodType.java
    │       │   │   ├── 📜Gender.java
    │       │   │   └── 📜Student.java
    │       │   ├── 📂dto
    │       │   │   ├── 📂request
    │       │   │   │   ├── 📜CreateStudentRequest.java
    │       │   │   │   ├── 📜MeStudentRequest.java
    │       │   │   │   └── 📜UpdateStudentRequest.java
    │       │   │   └── 📂response
    │       │   │       ├── 📜CreateStudentResponse.java
    │       │   │       ├── 📜StudentDetailResponse.java
    │       │   │       └── 📜StudentResponse.java
    │       │   ├── 📂repository
    │       │   │   └── 📜StudentRepository.java
    │       │   └── 📂service
    │       │       ├── 📜StudentService.java
    │       │       └── 📜StudentServiceImpl.java
    │       └── 📜OndobackApplication.java
    └── 📂resources
        ├── 📂templates
        │   └── 📜mail-auth.html
        └── 📜application.properties

</details>

<details>
  <summary>Front-end</summary>

    📦front
    ├── 📂public
    │   └── 📜ondoLogo.png
    └── 📂src
        ├── 📂api
        │   ├── 📜apiClient.ts
        │   ├── 📜audioApi.ts
        │   ├── 📜authApi.ts
        │   ├── 📜dashboardApi.ts
        │   ├── 📜diaryApi.ts
        │   ├── 📜noticeApi.ts
        │   ├── 📜obsLogApi.ts
        │   ├── 📜parentApi.ts
        │   ├── 📜scheduleApi.ts
        │   ├── 📜teacherApi.ts
        │   └── 📜webrtcApi.ts
        ├── 📂assets
        │   └── 📜react.svg
        ├── 📂components
        │   ├── 📂auth
        │   │   ├── 📜ProtectedRoute.tsx
        │   │   └── 📜RoleProtectedRoute.tsx
        │   ├── 📂common
        │   │   └── 📜Toast.tsx
        │   ├── 📂layout
        │   │   ├── 📜DashboardLayout.tsx
        │   │   └── 📜Navbar.tsx
        │   ├── 📂ui
        │   │   ├── 📜Button.tsx
        │   │   ├── 📜Input.tsx
        │   │   └── 📜Modal.tsx
        │   └── 📂workspace
        │       └── 📜WorkspaceCard.tsx
        ├── 📂features
        │   ├── 📂auth
        │   │   ├── 📜LoginPage.tsx
        │   │   └── 📜SignupPage.tsx
        │   ├── 📂meeting
        │   │   ├── 📂components
        │   │   │   ├── 📜AudioComponent.tsx
        │   │   │   ├── 📜MeetingRoom.tsx
        │   │   │   ├── 📜RecordingControl.tsx
        │   │   │   └── 📜VideoComponent.tsx
        │   │   └── 📂pages
        │   │       ├── 📜MeetingPage.tsx
        │   │       └── 📜MeetingResultPage.tsx
        │   ├── 📂parent
        │   │   └── 📜ParentDashboard.tsx
        │   ├── 📂student
        │   │   └── 📜StudentDashboard.tsx
        │   └── 📂teacher
        │       ├── 📂pages
        │       │   └── 📜StudentManagementPage.tsx
        │       └── 📜TeacherDashboard.tsx
        ├── 📂hooks
        │   └── 📜useAudioRecorder.ts
        ├── 📂stores
        │   ├── 📜authStore.ts
        │   ├── 📜ocrStore.ts
        │   ├── 📜toastStore.ts
        │   └── 📜uiStore.ts
        ├── 📜App.tsx
        ├── 📜index.css
        └── 📜main.tsx

</details>

---

## 👥 팀원 소개

| <img src="./images/조민제.jpg" width="150"> | <img src="./images/한현진.JPG" width="150"> | <img src="./images/신현성.jpg" width="150"> |
| :-----------------------------------------: | :-----------------------------------------: | :-----------------------------------------: |
|                 **조민제**                  |                 **한현진**                  |                 **신현성**                  |
|                     BE                      |                     BE                      |                     BE                      |

| <img src="./images/차지윤.jpg" width="150"> | <img src="./images/김소은.jpg" width="150"> | <img src="./images/윤호준.jpg" width="150"> |
| :-----------------------------------------: | :-----------------------------------------: | :-----------------------------------------: |
|                 **차지윤**                  |                 **김소은**                  |                 **윤호준**                  |
|                     BE                      |                     FE                      |                     FE                      |
