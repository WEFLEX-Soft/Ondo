package com.ondo.ondoback.diary.service;

import com.ondo.ondoback.diary.domain.Diary;
import com.ondo.ondoback.diary.domain.Mood;
import com.ondo.ondoback.diary.repository.DiaryRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestTemplate;

import java.util.List;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class AiEmotionService {

    private static final String GMS_URL = "https://gms.ssafy.io/gmsapi/api.openai.com/v1/chat/completions";
    private final DiaryRepository diaryRepository;
    private final RestTemplate restTemplate;
    @Value("${gms.api.key}")
    private String gmsApiKey;

    @Async
    @Transactional
    public void analyzeDiaryEmotion(Long diaryId) {
        Diary diary = diaryRepository.findById(diaryId).orElse(null);
        if (diary == null) {
            log.warn("감정분석 대상 일지를 찾을 수 없습니다: {}", diaryId);
            return;
        }

        try {
            String prompt = buildPrompt(diary.getContent());
            String response = callGmsApi(prompt);
            parseAndSave(diary, response);
        } catch (Exception e) {
            log.error("AI 감정분석 실패 (diaryId={}): {}", diaryId, e.getMessage());
        }
    }

    private String buildPrompt(String content) {
        return """
                너는 초등학생의 하루 일지를 읽고,
                선생님이 학생의 상태를 빠르게 이해할 수 있도록
                감정을 부드럽게 분석해주는 도우미야.
                
                이 분석은 진단이 아니라 참고용이야.
                아이를 단정하거나 평가하지 말고,
                항상 조심스럽고 따뜻한 표현을 사용해.
                
                [입력 정보]
                - 학생이 작성한 하루 일지 내용
                - 학생이 직접 선택한 감정 (좋아요 / 슬퍼요 / 평범해요)
                
                [분석 기준]
                1. 글에 드러난 감정 분위기
                2. 선택한 감정과 글 내용이 잘 맞는지
                3. 반복되거나 눈에 띄는 감정 신호가 있는지
                4. 선생님이 관심을 가지면 좋을지 여부
                
                [일기 내용]
                %s
                
                다음 JSON 형식으로만 응답해주세요. 다른 텍스트 없이 JSON만 출력하세요.
                {
                  "emotion": "HAPPY 또는 NORMAL 또는 SAD 중 하나",
                  "analysis": "한 줄로 감정 분석 요약 (초등학생 학부모/선생님이 읽을 수 있게 따뜻한 톤으로)"
                }
                """.formatted(content);
    }

    @SuppressWarnings("unchecked")
    private String callGmsApi(String prompt) {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.setBearerAuth(gmsApiKey);

        Map<String, Object> body = Map.of(
                "model", "gpt-4.1-mini",
                "messages", List.of(
                        Map.of("role", "system", "content", "당신은 초등학생 일기의 감정을 분석하는 전문가입니다. JSON으로만 응답하세요."),
                        Map.of("role", "user", "content", prompt)
                ),
                "max_tokens", 256,
                "temperature", 0.3
        );

        HttpEntity<Map<String, Object>> request = new HttpEntity<>(body, headers);
        ResponseEntity<Map> response = restTemplate.exchange(GMS_URL, HttpMethod.POST, request, Map.class);

        Map<String, Object> responseBody = response.getBody();
        List<Map<String, Object>> choices = (List<Map<String, Object>>) responseBody.get("choices");
        Map<String, Object> message = (Map<String, Object>) choices.get(0).get("message");
        return (String) message.get("content");
    }

    private void parseAndSave(Diary diary, String response) {
        // JSON 파싱 (```json 블록 제거)
        String json = response.trim();
        if (json.startsWith("```")) {
            json = json.replaceAll("```json\\s*", "").replaceAll("```\\s*", "");
        }

        // 간단한 파싱
        String emotion = extractValue(json, "emotion");
        String analysis = extractValue(json, "analysis");

        Mood aiEmotion;
        try {
            aiEmotion = Mood.valueOf(emotion.toUpperCase().trim());
        } catch (Exception e) {
            log.warn("AI 감정 값 파싱 실패 ({}), 기본값 NORMAL 사용", emotion);
            aiEmotion = Mood.NORMAL;
        }

        diary.updateAiAnalysis(aiEmotion, analysis);
        diaryRepository.save(diary);
        log.info("AI 감정분석 완료 (diaryId={}, emotion={}, analysis={})", diary.getId(), aiEmotion, analysis);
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
