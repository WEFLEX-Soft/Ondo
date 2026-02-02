package com.ondo.ondoback.meeting.service;

import com.google.cloud.speech.v1.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@Service
@RequiredArgsConstructor
public class SttServiceImpl implements SttService {

    private final SpeechSettings speechSettings;

    // STT 변환
    @Override
    public List<WordInfo> convert(Long meetingId, MultipartFile file) {

        try (SpeechClient speechClient = SpeechClient.create(speechSettings)) {

            byte[] audioBytes = file.getBytes();

            // 🔹 STT 설정 (LiveKit / MediaRecorder 기준)
//            RecognitionConfig config = RecognitionConfig.newBuilder()
//                    .setEncoding(RecognitionConfig.AudioEncoding.WEBM_OPUS)
//                    .setSampleRateHertz(48000)
//                    .setLanguageCode("ko-KR")
//                    .setEnableAutomaticPunctuation(true)
//                    .build();

            RecognitionConfig config = RecognitionConfig.newBuilder()
                    .setEncoding(RecognitionConfig.AudioEncoding.LINEAR16) // wav 기준
//                    .setSampleRateHertz(16000) // wav 변환 시 맞추기
                    .setModel("latest_long")
                    .setLanguageCode("en-US")
                    .setEnableAutomaticPunctuation(true)
                    .setEnableWordTimeOffsets(true)
                    .setDiarizationConfig( // 화자 구분
                            SpeakerDiarizationConfig.newBuilder()
                                    .setEnableSpeakerDiarization(true)
                                    .setMinSpeakerCount(2) // 2명으로만 구분
                                    .setMaxSpeakerCount(2)
                                    .build()
                    )
                    .build();


            RecognitionAudio audio = RecognitionAudio.newBuilder()
                    .setContent(com.google.protobuf.ByteString.copyFrom(audioBytes))
                    .build();

            RecognizeResponse response = speechClient.recognize(config, audio);

            // ⭐ 반드시 마지막 result
            SpeechRecognitionResult diarizedResult =
                    response.getResultsList()
                            .get(response.getResultsCount() - 1);

            return diarizedResult
                    .getAlternatives(0)
                    .getWordsList();

        } catch (IOException e) {
            e.printStackTrace(); // ⭐ 원인 로그 출력
            throw new RuntimeException("STT 변환 중 오류 발생", e);
        }
    }
}

