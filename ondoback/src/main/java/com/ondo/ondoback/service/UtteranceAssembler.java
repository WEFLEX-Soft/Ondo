package com.ondo.ondoback.service;

import com.google.cloud.speech.v1.WordInfo;
import org.springframework.stereotype.Component;

import java.time.Duration;
import java.util.ArrayList;
import java.util.List;

@Component
public class UtteranceAssembler {
//
//    public List<UtteranceDraft> assemble(List<WordInfo> words) {
//
//        List<UtteranceDraft> result = new ArrayList<>();
//
//        Integer currentSpeaker = null;
//        StringBuilder buffer = new StringBuilder();
//        Duration start = null;
//        Duration lastEnd = null;
//
//        for (WordInfo word : words) {
//
//            int speaker = word.getSpeakerTag();
//            Duration wordStart = toDuration(word.getStartTime());
//            Duration wordEnd = toDuration(word.getEndTime());
//
//            if (currentSpeaker == null) {
//                currentSpeaker = speaker;
//                start = wordStart;
//            }
//
//            // 🔹 화자 변경 or 2초 이상 침묵
//            if (speaker != currentSpeaker ||
//                    (lastEnd != null && wordStart.minus(lastEnd).toMillis() > 2000)) {
//
//                result.add(new UtteranceDraft(
//                        currentSpeaker,
//                        buffer.toString().trim(),
//                        start,
//                        lastEnd
//                ));
//
//                buffer.setLength(0);
//                currentSpeaker = speaker;
//                start = wordStart;
//            }
//
//            buffer.append(word.getWord()).append(" ");
//            lastEnd = wordEnd;
//        }
//
//        if (!buffer.isEmpty()) {
//            result.add(new UtteranceDraft(
//                    currentSpeaker,
//                    buffer.toString().trim(),
//                    start,
//                    lastEnd
//            ));
//        }
//
//        return result;
//    }
//
//    private Duration toDuration(com.google.protobuf.Duration d) {
//        return Duration.ofSeconds(d.getSeconds()).plusNanos(d.getNanos());
//    }
}
