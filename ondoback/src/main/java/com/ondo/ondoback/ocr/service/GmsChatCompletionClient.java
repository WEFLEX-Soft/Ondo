package com.ondo.ondoback.ocr.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.ondo.ondoback.ocr.dto.InferenceResult;
import com.ondo.ondoback.ocr.dto.OcrItem;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

import java.util.*;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

@Slf4j
@Component
@RequiredArgsConstructor
public class GmsChatCompletionClient {

    private final RestTemplate restTemplate;
    private final ObjectMapper om = new ObjectMapper();

    @Value("${gms.baseUrl}")
    private String baseUrl;

    @Value("${gms.model}")
    private String model;

    @Value("${gms.apiKey}")
    private String apiKey;

    public InferenceResult postprocess(List<OcrItem> items) {
        String userText = buildUserText(items);

        String system = """
                너는 "한국어 손글씨 OCR 후처리" 전문가다. 입력은 OCR 조각들의 (box, text) 목록이며, text에는 오타/누락/중복/깨짐/기호/수식/영문이 섞일 수 있다.
                목표:
                1) box 좌표를 이용해 읽기 순서로 재정렬
                2) 의미를 유지하며 자연스러운 한국어 문장으로 복원 (과잉 창작 금지)
                3) 복원된 문장을 기반으로 감정/정서 분석
                출력은 반드시 JSON 오브젝트 1개만. 마크다운/설명/코드블록/여분 텍스트 금지.
                                
                [입력 형식]
                각 항목은:
                - box=[x1,y1,x2,y2] (정수, 좌상단/우하단)
                - text="문자열"
                                
                [1) 읽기 순서 재정렬 규칙]
                - 각 box의 cy=(y1+y2)/2, h=(y2-y1)
                - 같은 줄 판정: 두 박스의 cy 차이가 min(hA,hB)*0.6 이내이거나, y구간이 충분히 겹치면 같은 줄.
                - 정렬: 줄은 위->아래(cy 오름차순). 같은 줄에서는 왼->오(x1 오름차순).
                - 빈 텍스트/의미없는 항목은 정렬 후 제외.
                                
                [2) 노이즈 정제 규칙]
                - 제거 대상(의미 없는 경우): LaTeX/수식 토큰(예: \\hookrightarrow, \\rightarrow, \\bigcirc), 단독 기호, 깨진 인코딩 문자, 의미 없는 반복.
                - 단, 문장 의미에 필요한 구두점(.,!?), 숫자, 단어는 최대한 보존.
                                
                [3) 문장 복원 규칙 (과잉 창작 금지)]
                - 입력 조각들의 의미를 최대한 보존해 자연스러운 한국어로 재구성한다.
                - 새 사실을 만들어내지 말 것: 인명/지명/날짜/숫자/구체적 사건을 입력에 없는데 추가 금지.
                - 짧은 조사/어미/띄어쓰기는 자연스럽게 보정 가능.
                - 여러 줄이면 줄바꿈(\\n) 유지.
                                
                [4) 감정 분석 규칙]
                - sentiment:
                  - POSITIVE: 기쁨/감사/자신감/희망/만족이 우세
                  - NEGATIVE: 슬픔/분노/불안/혐오/비난이 우세
                  - NEUTRAL: 정보 전달 위주, 감정 약함/중립
                - emotions는 0~1 실수. 합이 1일 필요 없음.
                  joy, sadness, anger, fear, disgust, surprise
                                
                [5) confidence 규칙]
                confidence는 "최종 reconstructedText가 맞을 가능성"이다.
                OCR 입력이 지저분한 것 자체는 감점 사유가 아니며, 감점은 오직 '내가 의미를 추측/보완한 정도'에 기반한다.
                                
                - 0.90~1.00: 거의 그대로 읽힘. 보정은 띄어쓰기/조사 수준.
                - 0.75~0.89: 일부 오타/누락을 문맥으로 보정했지만 근거 충분. 과잉 추측 없음.
                - 0.55~0.74: 문맥 추정이 꽤 필요했음. 그래도 가장 그럴듯한 한 가지로 복원.
                - 0.00~0.54: 추정이 많고 대안이 여러 개. 의미 불명확/과잉 보완 위험.
                                
                너는 결과가 자연스럽고 입력과 의미가 잘 맞으면 0.80 이상을 주어야 한다.
                                
                [출력 JSON 스키마]
                {
                  "reconstructedText": "...",
                  "sentiment": "POSITIVE|NEUTRAL|NEGATIVE",
                  "emotions": {"joy":0.0,"sadness":0.0,"anger":0.0,"fear":0.0,"disgust":0.0,"surprise":0.0},
                  "confidence": 0.0
                }
                반드시 이 키만 포함하고, 반드시 숫자는 소수로 출력.
                """;

        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("model", model);
        payload.put("messages", List.of(
                Map.of("role", "system", "content", system),
                // ✅ user 메시지는 "문자열"이어야 한다. (object 넣으면 400 뜸)
                Map.of("role", "user", "content", userText)
        ));
        payload.put("temperature", 0.2);

        String url = baseUrl + "/chat/completions";

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.setBearerAuth(apiKey);

        log.info("[GMS] start model={} items={}", model, items.size());

        ResponseEntity<String> res = restTemplate.exchange(
                url,
                HttpMethod.POST,
                new HttpEntity<>(payload, headers),
                String.class
        );

        if (!res.getStatusCode().is2xxSuccessful() || res.getBody() == null) {
            throw new RuntimeException("GMS failed. status=" + res.getStatusCode() + " body=" + res.getBody());
        }

        String body = res.getBody();

        try {
            JsonNode root = om.readTree(body);
            JsonNode contentNode = root.at("/choices/0/message/content");
            if (contentNode.isMissingNode() || contentNode.asText().isBlank()) {
                throw new RuntimeException("missing choices[0].message.content. body=" + body);
            }

            String content = contentNode.asText().trim();
            String jsonOnly = extractJsonObject(content);
            JsonNode out = om.readTree(jsonOnly);

            String reconstructed = textOrNull(out.get("reconstructedText"));
            String sentiment = textOrNull(out.get("sentiment"));
            Double confidence = out.has("confidence") && out.get("confidence").isNumber()
                    ? out.get("confidence").asDouble()
                    : null;

            Map<String, Double> emotions = new LinkedHashMap<>();
            JsonNode emo = out.get("emotions");
            if (emo != null && emo.isObject()) {
                emo.fieldNames().forEachRemaining(k -> {
                    JsonNode v = emo.get(k);
                    if (v != null && v.isNumber()) emotions.put(k, v.asDouble());
                });
            }

            InferenceResult result = new InferenceResult(reconstructed, sentiment, emotions, confidence);

            log.info("[GMS] done sentiment={} conf={}", sentiment, confidence);
            return result;

        } catch (Exception e) {
            throw new RuntimeException("GMS parse failed. body=" + body, e);
        }
    }

    // ===============================
    // ✅ 여기부터가 "OCR items 템플릿" 생성
    // ===============================

    private static final Pattern LATEX_NOISE = Pattern.compile(
            "(\\\\hookrightarrow|\\\\rightarrow|\\\\bigcirc|\\\\[a-zA-Z]+)"
    );

    private String buildUserText(List<OcrItem> items) {
        // 1) null/빈 텍스트 제거 + 정리
        List<OcrItem> cleaned = items.stream()
                .filter(it -> it != null && it.box() != null && it.box().size() >= 4)
                .map(it -> new OcrItem(it.box(), sanitize(it.text())))
                .filter(it -> it.text() != null && !it.text().isBlank())
                .filter(it -> !isMostlyNoise(it.text()))
                .collect(Collectors.toList());

        // 2) 라인(줄) 기반 그룹핑 후 정렬
        List<OcrItem> sorted = sortByLines(cleaned);

        // 3) "OCR items:" 템플릿으로 문자열 생성
        StringBuilder sb = new StringBuilder();
        sb.append("아래 OCR 결과를 기반으로 문장 복원 + 감정분석 해줘.\n");
        sb.append("입력은 OCR items 형식이다.\n\n");
        sb.append("OCR items:\n");

        for (int i = 0; i < sorted.size(); i++) {
            OcrItem it = sorted.get(i);
            List<Integer> b = it.box();
            String t = it.text().replace("\"", "\\\"");
            sb.append(i + 1)
                    .append(") box=[")
                    .append(b.get(0)).append(",")
                    .append(b.get(1)).append(",")
                    .append(b.get(2)).append(",")
                    .append(b.get(3)).append("] ")
                    .append("text=\"").append(t).append("\"")
                    .append("\n");
        }
        return sb.toString();
    }

    private String sanitize(String s) {
        if (s == null) return "";
        String t = s;

        // 깨진 문자 제거(�)
        t = t.replace("\uFFFD", "");

        // LaTeX 토큰 제거(LLM 혼란 줄임) - 완전 제거는 아니고 "노이즈"만
        t = LATEX_NOISE.matcher(t).replaceAll(" ");

        // 과도한 공백 정리
        t = t.replaceAll("\\s+", " ").trim();
        return t;
    }

    private boolean isMostlyNoise(String t) {
        if (t == null) return true;
        String s = t.trim();
        if (s.isEmpty()) return true;

        // 기호만 있는 경우 제거
        String only = s.replaceAll("[0-9A-Za-z가-힣]", "");
        boolean hasKoreanOrAlnum = s.matches(".*[0-9A-Za-z가-힣].*");
        if (!hasKoreanOrAlnum) return true;

        // 너무 짧고 의미없어 보이면 제거(선택)
        if (s.length() <= 1) return true;

        // LaTeX 잔재가 대부분이면 제거
        long letters = s.chars().filter(Character::isLetterOrDigit).count();
        if (letters == 0) return true;

        return false;
    }

    private List<OcrItem> sortByLines(List<OcrItem> items) {
        if (items.isEmpty()) return items;

        // 아이템에 cy/h 계산
        record BoxInfo(OcrItem item, double cy, double h, int x1) {}
        List<BoxInfo> infos = items.stream().map(it -> {
            List<Integer> b = it.box();
            int x1 = b.get(0), y1 = b.get(1), x2 = b.get(2), y2 = b.get(3);
            double cy = (y1 + y2) / 2.0;
            double h = Math.max(1, (y2 - y1));
            return new BoxInfo(it, cy, h, x1);
        }).sorted(Comparator.comparingDouble(BoxInfo::cy)).toList();

        // 줄 그룹핑
        List<List<BoxInfo>> lines = new ArrayList<>();
        for (BoxInfo bi : infos) {
            boolean placed = false;
            for (List<BoxInfo> line : lines) {
                // line 대표값: 평균 cy, 평균 h
                double lineCy = line.stream().mapToDouble(BoxInfo::cy).average().orElse(bi.cy);
                double lineH = line.stream().mapToDouble(BoxInfo::h).average().orElse(bi.h);

                // 같은 줄 조건: |cy - lineCy| <= min(h, lineH)*0.6
                double tol = Math.min(bi.h, lineH) * 0.6;
                if (Math.abs(bi.cy - lineCy) <= tol) {
                    line.add(bi);
                    placed = true;
                    break;
                }
            }
            if (!placed) {
                List<BoxInfo> newLine = new ArrayList<>();
                newLine.add(bi);
                lines.add(newLine);
            }
        }

        // 줄 정렬(위->아래) + 줄 내부 정렬(좌->우)
        lines.sort(Comparator.comparingDouble(line -> line.stream().mapToDouble(BoxInfo::cy).average().orElse(0)));
        List<OcrItem> out = new ArrayList<>();
        for (List<BoxInfo> line : lines) {
            line.sort(Comparator.comparingInt(BoxInfo::x1));
            for (BoxInfo bi : line) out.add(bi.item);
        }
        return out;
    }

    private String textOrNull(JsonNode n) {
        return (n == null || n.isNull()) ? null : n.asText();
    }

    private String extractJsonObject(String s) {
        int start = s.indexOf('{');
        int end = s.lastIndexOf('}');
        if (start < 0 || end < 0 || end <= start) return s;
        return s.substring(start, end + 1);
    }
}
