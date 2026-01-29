package com.ondo.ondoback.service;

import com.google.cloud.speech.v1.*;
import com.google.protobuf.ByteString;
import com.ondo.ondoback.service.dto.SttUtterance;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.io.File;
import java.nio.file.Files;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class GoogleSttService {

    private final SpeechClient speechClient;
    private final GcsUploader gcsUploader;

    // 침묵 기준 (초)
    private static final float SILENCE_THRESHOLD_SEC = 0.8f;

    // 단어 하나에 흡수된 침묵 보정용
    private static final float MAX_WORD_DURATION_SEC = 1.5f;

    public List<SttUtterance> recognize(File audioFile) throws Exception {

        String gcsUri = gcsUploader.upload(
                audioFile,
                "stt/" + audioFile.getName()
        );

        //.wav 파일 기준
//        RecognitionConfig config =
//                RecognitionConfig.newBuilder()
//                        .setEncoding(RecognitionConfig.AudioEncoding.LINEAR16) // 모델
//                        .setLanguageCode("ko-KR")
//                        .setEnableAutomaticPunctuation(true)
//                        .setEnableWordTimeOffsets(true)
//                        .build();

        //.webm 파일 기준
        RecognitionConfig config = RecognitionConfig.newBuilder()
                .setEncoding(RecognitionConfig.AudioEncoding.WEBM_OPUS) // 모델
                .setSampleRateHertz(48000) // 헤르츠 : 보통 livekit은 48000
                .setAudioChannelCount(2) // 스테레오 (2채널)
                .setLanguageCode("ko-KR")
                .setEnableAutomaticPunctuation(true)
                .setEnableWordTimeOffsets(true)
                .build();

        RecognitionAudio audio =
                RecognitionAudio.newBuilder()
                        .setUri(gcsUri)
                        .build();

        LongRunningRecognizeResponse response =
                speechClient
                        .longRunningRecognizeAsync(config, audio)
                        .get();

        List<SttUtterance> results = new ArrayList<>();

        for (SpeechRecognitionResult r : response.getResultsList()) {

            SpeechRecognitionAlternative alt = r.getAlternatives(0);
            if (alt.getWordsCount() == 0) continue;

            results.addAll(
                    splitBySilenceAndDuration(
                            alt.getWordsList(),
                            SILENCE_THRESHOLD_SEC,
                            MAX_WORD_DURATION_SEC
                    )
            );
        }

        return results;
    }

    /**
     * WordInfo 리스트를
     * 1) 단어 간 침묵
     * 2) 단어 하나에 흡수된 과도한 길이
     * 기준으로 분리
     */
    private List<SttUtterance> splitBySilenceAndDuration(
            List<WordInfo> words,
            float silenceSec,
            float maxWordDurationSec
    ) {
        List<SttUtterance> utterances = new ArrayList<>();
        if (words.isEmpty()) return utterances;

        StringBuilder text = new StringBuilder();
        float utteranceStart = -1f;
        float lastWordEnd = -1f;

        for (WordInfo w : words) {
//            System.out.println(w); // 디버깅용

            float wordStart =
                    w.getStartTime().getSeconds()
                            + w.getStartTime().getNanos() / 1_000_000_000f;

            float wordEnd =
                    w.getEndTime().getSeconds()
                            + w.getEndTime().getNanos() / 1_000_000_000f;

            float gap = (lastWordEnd >= 0) ? wordStart - lastWordEnd : 0f;
            float duration = wordEnd - wordStart;

            // 발화 분리 조건
            if (lastWordEnd >= 0 &&
                    (gap >= silenceSec ||           // 단어 사이 침묵
                     duration >= maxWordDurationSec // 단어에 흡수된 침묵
                    )
            ) {
                utterances.add(new SttUtterance(
                        text.toString().trim(),
                        utteranceStart,
                        lastWordEnd
                ));

                text.setLength(0);
                utteranceStart = -1f;
            }

            if (utteranceStart < 0) {
                utteranceStart = wordStart;
            }

            text.append(w.getWord()).append(" ");
            lastWordEnd = wordEnd;
        }

        // 마지막 발화
        if (text.length() > 0) {
            utterances.add(new SttUtterance(
                    text.toString().trim(),
                    utteranceStart,
                    lastWordEnd
            ));
        }

        return utterances;
    }
}
