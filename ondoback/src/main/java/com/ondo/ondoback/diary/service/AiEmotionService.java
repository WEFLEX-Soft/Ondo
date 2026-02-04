package com.ondo.ondoback.diary.service;

import com.ondo.ondoback._global.exception.NotFoundException;
import com.ondo.ondoback.diary.domain.Diary;
import com.ondo.ondoback.diary.domain.Mood;
import com.ondo.ondoback.diary.repository.DiaryRepository;
import com.ondo.ondoback.student.domain.Student;
import com.ondo.ondoback.student.repository.OndoRepository;
import com.ondo.ondoback.student.repository.StudentRepository;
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
    private final StudentRepository studentRepository;
    private final OndoRepository ondoRepository;
    private final RestTemplate restTemplate;
    @Value("${gms.api.key}")
    private String gmsApiKey;

    @Async
    @Transactional
    public void analyzeDiaryEmotion(Diary diary, Long studentId) {
        Long diaryId = diary.getId();
        if (diary == null) {
            log.warn("감정분석 대상 일지를 찾을 수 없습니다: {}", diaryId);
            return;
        }

        try {
            String prompt = buildPrompt(diary.getContent());
            String response = callGmsApi(prompt);
            parseAndSave(diary, response, studentId);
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
                
                분석한 정보를 활용해서 이 아이의 감정상태를
                0부터 100.0 사이의 double 형태의 숫자로 점수를 나타내줘.
                가장 평범한 상태일 때의 점수 기준은 50점으로 잡아야돼.
                기분이 우울할 수록 0점에 가깝고 기쁠 수록 100점에 가깝게 점수를 내줘.
                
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
                  "content": "입력 정보를 바탕으로 조합해서 한 문장으로 정리해줘. 단, 너가 임의로 추론해서 없는 이야기를 작성하지마. 아이가 직접 일기를 쓴 것 처러 작성해줘",
                  "emotion": "HAPPY 또는 NORMAL 또는 SAD 중 하나",
                  "analysis": "한 줄로 감정 분석 요약 (초등학생 학부모/선생님이 읽을 수 있게 따뜻한 톤으로)",
                  "score": "아이의 감정상태 0.0 ~ 100.0 사이의 점수, string 형식으로 답변해줘"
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

    private void parseAndSave(Diary diary, String response, Long studentId) {
        // JSON 파싱 (```json 블록 제거)
        String json = response.trim();
        log.info("ai response json: {}", json);
        if (json.startsWith("```")) {
            json = json.replaceAll("```json\\s*", "").replaceAll("```\\s*", "");
        }

        // 파싱
        String content = diary.getContent();
        if (content.startsWith("[주제")) {
            content = extractValue(json, "content");
        }
        String emotion = extractValue(json, "emotion");
        String analysis = extractValue(json, "analysis");
        String score = extractValue(json, "score");

        Mood aiEmotion;
        try {
            aiEmotion = Mood.valueOf(emotion.toUpperCase().trim());
        } catch (Exception e) {
            log.warn("AI 감정 값 파싱 실패 ({}), 기본값 NORMAL 사용", emotion);
            aiEmotion = Mood.NORMAL;
        }

        Double ondo;
        try {
            ondo = Double.parseDouble(score);
        } catch (Exception e) {
            log.warn("AI 온도 값 파싱 실패 ({}), 기본값 50 사용", score);
            ondo = 50.0;
        }

        diary.updateAiAnalysis(aiEmotion, analysis, content);
        diaryRepository.save(diary);
        long count = diaryRepository.findDiariesByStudentId(studentId).stream().count();
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new NotFoundException("없는 학생 입니다."));
        student.updateOndoAverage(ondo, count);
        ondoRepository.save(studentId, ondo);


        log.info("AI 감정분석 완료 (diaryId={}, emotion={}, analysis={}, score={})", diary.getId(), aiEmotion, analysis, score);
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
