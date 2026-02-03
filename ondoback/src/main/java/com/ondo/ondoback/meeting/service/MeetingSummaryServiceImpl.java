package com.ondo.ondoback.meeting.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.ondo.ondoback.meeting.domain.MeetingContent;
import com.ondo.ondoback.meeting.domain.MeetingUtterance;
import com.ondo.ondoback.meeting.domain.enums.MeetingCategory;
import com.ondo.ondoback.meeting.dto.response.AiSummaryResponse;
import com.ondo.ondoback.meeting.repository.MeetingContentRepository;
import com.ondo.ondoback.meeting.repository.MeetingRepository;
import com.ondo.ondoback.meeting.repository.MeetingUtteranceRepository;
import com.ondo.ondoback.meeting.domain.Meeting;
import org.springframework.transaction.annotation.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.List;
import java.util.Map;

@Slf4j
@Service
@Transactional
@RequiredArgsConstructor
public class MeetingSummaryServiceImpl implements MeetingSummaryService {

    private static final String GMS_URL = "https://gms.ssafy.io/gmsapi/api.openai.com/v1/chat/completions";
    private final RestTemplate restTemplate;
    private final MeetingContentRepository meetingContentRepository;
    private final MeetingRepository meetingRepository;
    private final MeetingUtteranceRepository meetingUtteranceRepository;

    @Value("${gms.api.key}")
    private String gmsApiKey;

    // 그 전에 이미 만들어진 meeting content를 바탕으로.
    // @Async 제거 - processAudioAsync에서 이미 비동기로 호출되므로 중첩 @Async는 트랜잭션 문제 발생
    @Transactional
    @Override
    public void summaryMeeting(Long meetingId, List<MeetingUtterance> transcript) {

        log.info("############# 화상상담 요약 시작 (meetingId={})", meetingId);

        // 1️⃣ 기존 meeting_content 반드시 조회 (없으면 종료)
        MeetingContent meetingContent =
                meetingContentRepository.findByMeeting_Id(meetingId)
                        .orElse(null);

        if (meetingContent == null) {
            log.warn("해당 미팅의 meeting_content가 존재하지 않습니다: {}", meetingId);
            return;
        }

        // 2️⃣ 대화 스크립트 검증
        if (transcript == null || transcript.isEmpty()) {
            log.warn("미팅 요약 대상 스크립트가 없습니다: {}", meetingId);
            return;
        }

        try {
            // 3️⃣ 대화 스크립트 문자열 생성
            StringBuilder sb = new StringBuilder();
            for (MeetingUtterance mu : transcript) {
                sb.append(mu.getSpeakerRole())
                        .append(": ")
                        .append(mu.getContent())
                        .append("\n");
            }

            log.info("############# 화상상담 요약 중 : 대화내역 구성 완료 (meetingId={})", meetingId);

            // 4️⃣ AI 호출
            String prompt = buildPrompt(sb.toString());
            String response = callGmsApi(prompt);
            log.info("AI 응답 원본 (meetingId={}): {}", meetingId, response);

            // 5️⃣ JSON → DTO 파싱 (마크다운 코드블록 제거)
            String jsonResponse = response.trim();
            if (jsonResponse.startsWith("```json")) {
                jsonResponse = jsonResponse.substring(7);
            } else if (jsonResponse.startsWith("```")) {
                jsonResponse = jsonResponse.substring(3);
            }
            if (jsonResponse.endsWith("```")) {
                jsonResponse = jsonResponse.substring(0, jsonResponse.length() - 3);
            }
            jsonResponse = jsonResponse.trim();

            ObjectMapper objectMapper = new ObjectMapper();
            AiSummaryResponse aiSummary =
                    objectMapper.readValue(jsonResponse, AiSummaryResponse.class);

            // 6️⃣ 기존 엔티티 UPDATE (🔥 INSERT 절대 아님)
            meetingContent.updateAiSummary(
                    MeetingCategory.from(aiSummary.getPrimaryCategory()),
                    MeetingCategory.from(aiSummary.getSecondaryCategory()),
                    aiSummary.getPrimarySummary(),
                    aiSummary.getSecondarySummary()
            );

            // ⚠️ @Transactional 이므로 save() 호출 안 해도 UPDATE 됨
            // meetingContentRepository.save(meetingContent);

            log.info(
                    "AI 미팅 요약 완료 (meetingId={}, firstCategory={}, secondCategory={})",
                    meetingId,
                    aiSummary.getPrimaryCategory(),
                    aiSummary.getSecondaryCategory()
            );

        } catch (Exception e) {
            log.error("AI 미팅 분석 및 요약 실패 (meetingId={})", meetingId, e);
        }
    }


    /**
     * 상담일지 초안 생성 (LLM 활용)
     */
    @Override
    @Transactional(readOnly = true)
    public String generateLogDraft(Long meetingId) {
        log.info("############# 상담일지 초안 생성 시작 (meetingId={})", meetingId);

        // 1. Meeting 조회
        Meeting meeting = meetingRepository.findById(meetingId)
                .orElseThrow(() -> new RuntimeException("Meeting not found: " + meetingId));

        // 2. MeetingContent (AI 분석 결과) 조회
        MeetingContent meetingContent = meetingContentRepository.findByMeeting_Id(meetingId)
                .orElse(null);

        // 3. MeetingUtterance (STT 대화 내용) 조회
        List<MeetingUtterance> utterances = meetingUtteranceRepository
                .findByMeetingIdOrderByAbsoluteStartAsc(meetingId);

        // 4. 프롬프트 구성
        String prompt = buildLogDraftPrompt(meeting, meetingContent, utterances);

        // 5. LLM API 호출
        String draft = callGmsApiForDraft(prompt);

        log.info("############# 상담일지 초안 생성 완료 (meetingId={})", meetingId);
        return draft;
    }

    private String buildLogDraftPrompt(Meeting meeting, MeetingContent content, List<MeetingUtterance> utterances) {
        StringBuilder sb = new StringBuilder();

        // 기본 정보
        String studentName = meeting.getStudent() != null ? meeting.getStudent().getUsername() : "(학생명 없음)";
        String meetingDate = meeting.getCreatedAt() != null
                ? meeting.getCreatedAt().toLocalDate().toString()
                : "(날짜 없음)";

        sb.append("당신은 초등학교 교사가 작성하는 상담일지 초안을 작성하는 전문가입니다.\n");
        sb.append("아래 정보를 바탕으로 공식적인 상담일지 형식으로 작성해주세요.\n\n");

        sb.append("## 기본 정보\n");
        sb.append("- 학생: ").append(studentName).append("\n");
        sb.append("- 상담일: ").append(meetingDate).append("\n");
        sb.append("- 상담유형: 학부모 화상상담\n\n");

        // AI 분석 결과
        if (content != null) {
            sb.append("## AI 분석 결과\n");
            if (content.getFirstCategory() != null) {
                sb.append("- 주요주제: ").append(content.getFirstCategory()).append("\n");
                sb.append("- 주요내용: ").append(content.getFirstSummary()).append("\n");
            }
            if (content.getSecondCategory() != null) {
                sb.append("- 부가주제: ").append(content.getSecondCategory()).append("\n");
                sb.append("- 부가내용: ").append(content.getSecondSummary()).append("\n");
            }
            sb.append("\n");
        }

        // 상담 메모
        if (meeting.getMemo() != null && !meeting.getMemo().isBlank()) {
            sb.append("## 교사 메모\n");
            sb.append(meeting.getMemo()).append("\n\n");
        }

        // STT 대화 내용
        if (utterances != null && !utterances.isEmpty()) {
            sb.append("## 실제 대화 내용\n");
            for (MeetingUtterance u : utterances) {
                String role = "TEACHER".equals(u.getSpeakerRole()) ? "교사" : "학부모";
                sb.append(role).append(": ").append(u.getContent()).append("\n");
            }
            sb.append("\n");
        }

        sb.append("## 작성 요청\n");
        sb.append("위 내용을 바탕으로 다음 형식의 상담일지를 작성해주세요:\n\n");
        sb.append("1. 상담 배경 (1~2문장으로 간결하게)\n");
        sb.append("2. 주요 상담 내용 (핵심 논의사항을 bullet point로 정리)\n");
        sb.append("3. 학부모 의견 (학부모가 말한 내용 요약)\n");
        sb.append("4. 향후 계획 (후속 조치사항)\n\n");
        sb.append("문체는 간결하고 객관적인 기록 형식으로 작성해주세요.\n");
        sb.append("마크다운이나 특수 기호 없이 일반 텍스트로 작성해주세요.\n");

        return sb.toString();
    }

    private String callGmsApiForDraft(String prompt) {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.setBearerAuth(gmsApiKey);

        Map<String, Object> body = Map.of(
                "model", "gpt-4.1-mini",
                "messages", List.of(
                        Map.of("role", "system", "content", "당신은 초등학교 상담일지 작성을 돕는 전문 어시스턴트입니다. 공식적이고 객관적인 문체로 작성하세요."),
                        Map.of("role", "user", "content", prompt)
                ),
                "temperature", 0.5
        );

        HttpEntity<Map<String, Object>> request = new HttpEntity<>(body, headers);
        ResponseEntity<Map> response = restTemplate.exchange(GMS_URL, HttpMethod.POST, request, Map.class);

        Map<String, Object> responseBody = response.getBody();
        List<Map<String, Object>> choices = (List<Map<String, Object>>) responseBody.get("choices");
        Map<String, Object> message = (Map<String, Object>) choices.get(0).get("message");
        return (String) message.get("content");
    }

    private String buildPrompt(String content) {
        return """
                당신은 상담 대화 스크립트를 분석하여
                상담의 핵심 내용을 분류하고 요약하는
                상담 기록 전문 AI 분석 도우미입니다.
                
                모든 분석과 요약은 반드시 아래에 제공된
                상담 대화 스크립트에 포함된 내용만을 근거로 해야 하며,
                스크립트에 없는 정보나 AI의 추측, 주관적인 해석은
                절대 포함해서는 안 됩니다.
                
                [입력 정보]
                - 상담에 참여한 두 명의 사람의 대화 스크립트
                
                [대화 스크립트 내용]
                %s
                
                [분석 지침]
                1. 아래 6개의 카테고리 중에서
                   상담의 중심이 되는 주 카테고리 1개와
                   보조적인 부 카테고리 1개를 선택하라.
                
                   - 학습
                   - 생활
                   - 친구
                   - 진로
                   - 가정
                   - 민원
                
                2. 각 카테고리에 대해 상담 내용을 요약하라.
                   요약 문장에는 해당 판단의 근거가 자연스럽게 포함되어야 한다.
                
                [출력 제약 사항]
                1. 응답은 반드시 유효한 JSON 포맷이어야 한다.
                2. 마크다운, 설명 문장, 추가 텍스트를 절대 포함하지 마라.
                3. JSON 키는 아래 4개만 사용하라.
                   - primaryCategory
                   - secondaryCategory
                   - primarySummary
                   - secondarySummary
                4. 요약에는 줄바꿈 문자(\\n)를 사용하여 가독성 있게 작성하라.
                5. 각 요약은 최대 3줄 이내로 작성하라.
                6. 대화 스크립트에 명확한 근거가 없는 카테고리는 선택하지 마라.
                
                [응답 예시]
                {
                  "primaryCategory": "학습",
                  "secondaryCategory": "가정",
                  "primarySummary": "요약 내용",
                  "secondarySummary": "요약 내용"
                }
                """.formatted(content);
    }


    private String callGmsApi(String prompt) {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.setBearerAuth(gmsApiKey);

        Map<String, Object> body = Map.of(
                "model", "gpt-4.1-mini",
                "messages", List.of(
                        Map.of("role", "system", "content", "당신은 초등학생 교사와, 초등학생 혹은 그의 학부모와의 상담을 분석하는 전문가입니다. JSON으로만 응답하세요."),
                        Map.of("role", "user", "content", prompt)
                ),
                "temperature", 0.3
        );

        HttpEntity<Map<String, Object>> request = new HttpEntity<>(body, headers);
        ResponseEntity<Map> response = restTemplate.exchange(GMS_URL, HttpMethod.POST, request, Map.class);

        Map<String, Object> responseBody = response.getBody();
        List<Map<String, Object>> choices = (List<Map<String, Object>>) responseBody.get("choices");
        Map<String, Object> message = (Map<String, Object>) choices.get(0).get("message");
        return (String) message.get("content");
    }

    private void parseAndSave(MeetingContent meetingContent, String response) {

        try {
            ObjectMapper objectMapper = new ObjectMapper();

            //  JSON → DTO
            AiSummaryResponse aiSummary =
                    objectMapper.readValue(response, AiSummaryResponse.class);

            //  Enum 변환 + Entity 반영
            meetingContent.updateAiSummary(
                    MeetingCategory.from(aiSummary.getPrimaryCategory()),
                    MeetingCategory.from(aiSummary.getSecondaryCategory()),
                    aiSummary.getPrimarySummary(),
                    aiSummary.getSecondarySummary()
            );

            // 저장
            meetingContentRepository.save(meetingContent);

            log.info(
                    "AI 미팅 요약 저장 완료 (meetingId={}, firstCategory={}, secondCategory={})",
                    meetingContent.getMeeting().getId(),
                    aiSummary.getPrimaryCategory(),
                    aiSummary.getSecondaryCategory()
            );

        } catch (Exception e) {
            log.error("AI 요약 파싱/저장 실패 (meetingId={})", meetingContent.getMeeting().getId(), e);
        }
    }


    private String extractValue(String json, String key) {
        try {
            int keyIdx = json.indexOf("\"" + key + "\"");
            int colonIdx = json.indexOf(":", keyIdx);
            int valueStart = json.indexOf("\"", colonIdx) + 1;
            int valueEnd = json.indexOf("\"", valueStart);
            return json.substring(valueStart, valueEnd);
        } catch (Exception e) {
            return "";
        }
    }
}
