package com.ondo.ondoback.service;

import com.ondo.ondoback.domain.MeetingContent;
import com.ondo.ondoback.domain.MeetingUtterance;
import com.ondo.ondoback.repository.MeetingContentRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@Slf4j
@Service
@Transactional
@RequiredArgsConstructor
public class MeetingSummaryServiceImpl implements MeetingSummaryService {

    private static final String GMS_URL = "https://gms.ssafy.io/gmsapi/api.openai.com/v1/chat/completions";
//    private final MeetingTranscriptService meetingTranscriptService;
    private final RestTemplate restTemplate;
    private final MeetingContentRepository meetingContentRepository;

    @Value("${gms.api.key}")
    private String gmsApiKey;
    // 그 전에 이미 만들어진 meeting content를 바탕으로.
    @Async
    @Override
    public void summaryMeeting(Long meetingId, List<MeetingUtterance> transcript) {
        System.out.println("############# 화상상담 요약 시작");

        MeetingContent meetingContent =
                meetingContentRepository.findByMeetingId(meetingId).orElse(null);

        if (meetingContent == null) {
            log.warn("해당 미팅을 찾을 수 없습니다: {}", meetingId);
            return;
        }

        if (transcript.isEmpty()) {
            log.warn("미팅요약 대상 미팅 스크립트를 찾을 수 없습니다: {}", meetingId);
            return;
        }


        System.out.println("############# 화상상담 요약 중 : 대화내역 불러오기 시도 중 .....");

        try {
            StringBuilder sb = new StringBuilder();
            for (MeetingUtterance mu : transcript) {
                sb.append(mu.getSpeakerRole())
                        .append(": ")
                        .append(mu.getContent())
                        .append("\n");
            }


            System.out.println("############# 화상상담 요약 중 : 대화내역 불러오기 완료");

            String prompt = buildPrompt(sb.toString());
            String response = callGmsApi(prompt);

            System.out.println("############# 화상상담 요약 중 : ai 요약 완료");
            String summary = parseAndSave(meetingContent, response);
            System.out.println("############# 화상상담 요약 중 : ai 저장 완료");
            return;

        } catch (Exception e) {
            log.error("AI 미팅 분석 및 요약 실패 (meeting={}): {}", meetingId, e.getMessage());
            return;
        }
    }


    private String buildPrompt(String content) {
        return """
                당신은 상담 대화 스크립트를 읽고, 상담의 내용을 분석하고 요약하는
                상담 대화 전문 요약 분석 AI 도우미 비서입니다.
                
                이 분석과 요약에는 정확하게 대화 스크립트에 작성된 내용만을 기반으로 작성되어야 하며,
                대화 스크립트에 없는 내용이나, AI의 주관적인 의견 개입이 절대 없어야 합니다.
                
                [입력 정보]
                - 상담에 참여한 두 명의 사람의 대화 내용 스크립트
                
                [대화 스크립트 내용]
                %s
                
                [제약 사항]
                1. 응답은 반드시 유효한 JSON 포맷이어야 한다.
                2. 마크다운(```json) 태그나 다른 설명 텍스트를 절대 포함하지 마라.
                3. 요약 내용은 줄바꿈 문자(\\n)를 사용하여 가독성 있게 작성하라.
                4. JSON 키는 반드시 "summary" 하나만 사용하라.
                5. 요약은 다섯 줄 이내로 작성하라.
                6. 요약 줄마다 줄바꿈을 반드시 사용하라.
                7. 요약 문장마다 요약의 근거도 같이 설명하라.
                
                [응답 예시]
                {
                  "summary": "내용"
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

    private String parseAndSave(MeetingContent meetingContent, String response) {
        // JSON 파싱 (```json 블록 제거)
        String json = response.trim();
        if (json.startsWith("```")) {
            json = json.replaceAll("```json\\s*", "").replaceAll("```\\s*", "");
        }

        // 간단한 파싱
        String summary = extractValue(json, "summary");

        meetingContent.updateAiSummary(summary);
        meetingContentRepository.save(meetingContent);
        log.info("AI 미팅 내용 분석 및 요약 완료 (meetingId={}, summary={})", meetingContent.getId(), summary);

        return summary;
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
