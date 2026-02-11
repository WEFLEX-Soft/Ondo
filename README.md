# 🌡️ 온도
![온도 타이틀](/images/타이틀.png)

---
## 📅 프로젝트 기간
- **개발 기간** : 2026.01.12 ~ 2026.02.08 **(4주)**
- **개발 인원** : 6명

---
## 💡 기획 의도: '적자생존(跡字生存)', 적어야 살아남는 교사들

> **"아이들을 사랑해서 선생님이 되었는데, 하루의 절반은 모니터 앞에서 타이핑만 하고 있습니다."**

대한민국 초등교사들 사이에서는 '**적자생존**'이라는 말이 환경에 적응하는 것이 아닌, "**적어야 생존한다**"는 자조적인 의미로 통용되고 있습니다.

* **Pain Point (문제점)**
    * **과도한 기록 업무:** 생활기록부, 행동발달특기사항, 관찰 일지, 상담 기록 등 교사가 작성하고 관리해야 할 데이터가 너무 많습니다.

    * **데이터의 파편화:** 손글씨 메모, 여러 파일, 머릿속 기억 등으로 기록이 분산되어 있어, 정작 필요할 때(나이스 입력 등) 데이터를 찾고 정리하는 데 막대한 시간이 소요됩니다.

    * **행정 시스템의 한계:** 기존 교육행정정보시스템(NEIS)은 입력 과정이 번거롭고 직관적이지 않아 교사들의 피로도를 가중시킵니다.

* **Solution (해결책)**
    * 흩어진 기록을 한곳에 모으고(통합), AI를 활용해 기록을 자동화/분석하여 교사를 행정 업무로부터 해방시키고 **교육의 본질인 '학생 케어'에 집중**할 수 있도록 돕습니다.
---
## ✨ 주요 기능

사진과 함께 기능들 작성하면 좋을 듯.

---
## 🛠️ 기술 스택 - back / front / infra / ai / communication 등 각자 쓰기 (버전 정보까지?는 몰루)

### Backend

### Frontend

### infra

### ai

### communication

---
## 🌐 시스템 아키텍처 - 현성

---
## 💾 DB 스키마 - 현진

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
| :---: | :---: | :---: |
| **조민제** | **한현진** | **신현성** |
| BE | BE | BE |


| <img src="./images/차지윤.jpg" width="150"> | <img src="./images/김소은.jpg" width="150"> | <img src="./images/윤호준.jpg" width="150"> |
| :---: | :---: | :---: |
| **차지윤** | **김소은** | **윤호준** |
| BE | FE | FE |

