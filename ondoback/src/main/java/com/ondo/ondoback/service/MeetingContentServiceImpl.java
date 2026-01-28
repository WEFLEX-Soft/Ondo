package com.ondo.ondoback.service;

import com.ondo.ondoback.common.response.ApiResponse;
import com.ondo.ondoback.domain.Meeting;
import com.ondo.ondoback.domain.MeetingContent;
import com.ondo.ondoback.dto.request.MeetingContentRequest;
import com.ondo.ondoback.dto.response.MeetingContentResponse;
import com.ondo.ondoback.repository.MeetingContentRepository;
import com.ondo.ondoback.repository.MeetingRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.google.cloud.speech.v1.WordInfo;
import org.springframework.web.multipart.MultipartFile;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;


@Service
@Transactional
@RequiredArgsConstructor
public class MeetingContentServiceImpl implements MeetingContentService {

    private final MeetingContentRepository meetingContentRepository;
    private final MeetingRepository meetingRepository;

    private final SttService sttService;
    private final UtteranceAssembler utteranceAssembler;

    @Override
    public ApiResponse<MeetingContentResponse> save(MeetingContentRequest request) {
        Meeting meeting = meetingRepository.findById(request.getMeetingId()).orElse(null);
        if (meeting == null) {
            return ApiResponse.fail("상담 기록이 존재하지 않습니다");
        }

        MeetingContent content = MeetingContent.of(
                meeting,
                request.getSttScript(),
                request.getAiSummary()
        );

        MeetingContent saved = meetingContentRepository.save(content);
        return ApiResponse.ok(MeetingContentResponse.from(saved));
    }

    @Override
    @Transactional(readOnly = true)
    public ApiResponse<MeetingContentResponse> findByMeetingId(Long meetingId) {
        MeetingContent content = meetingContentRepository.findByMeetingId(meetingId).orElse(null);
        if (content == null) {
            return ApiResponse.fail("상담 내용이 존재하지 않습니다");
        }
        return ApiResponse.ok(MeetingContentResponse.from(content));
    }

    @Override
    public ApiResponse<MeetingContentResponse> updateAiSummary(Long meetingId, String aiSummary) {
        MeetingContent content = meetingContentRepository.findByMeetingId(meetingId).orElse(null);
        if (content == null) {
            return ApiResponse.fail("상담 내용이 존재하지 않습니다");
        }

        content.updateAiSummary(aiSummary);
        return ApiResponse.ok(MeetingContentResponse.from(content));
    }

    @Override
    public ApiResponse<Void> deleteByMeetingId(Long meetingId) {
        MeetingContent content = meetingContentRepository.findByMeetingId(meetingId).orElse(null);
        if (content == null) {
            return ApiResponse.fail("상담 내용이 존재하지 않습니다");
        }
        meetingContentRepository.delete(content);
        return ApiResponse.ok(null);
    }
//
//    @Override
//    public List<Utterance> createStt(Long meetingId, MultipartFile file) {
//
//        List<WordInfo> words = sttService.convert(meetingId, file);
//
//
//        // 🔴 여기 추가
//        System.out.println("===== RAW WORD INFO =====");
//        for (WordInfo w : words) {
//            System.out.printf(
//                    "word='%s', speakerTag=%d, start=%.2f, end=%.2f%n",
//                    w.getWord(),
//                    w.getSpeakerTag(),
//                    w.getStartTime().getSeconds()
//                            + w.getStartTime().getNanos() / 1_000_000_000.0,
//                    w.getEndTime().getSeconds()
//                            + w.getEndTime().getNanos() / 1_000_000_000.0
//            );
//        }
//        System.out.println("=========================");
//
//        List<UtteranceDraft> drafts = utteranceAssembler.assemble(words);
//
//        Map<Integer, Integer> speakerMap = new HashMap<>();
//        List<Utterance> result = new ArrayList<>();
//        int nextSpeaker = 1;
//        int order = 1;
//
//        for (UtteranceDraft d : drafts) {
//
//            int speakerTag = d.speakerTag();
//            int speaker;
//
//            if (speakerMap.containsKey(speakerTag)) {
//                speaker = speakerMap.get(speakerTag);
//            } else if (nextSpeaker <= 2) {
//                speaker = nextSpeaker;
//                speakerMap.put(speakerTag, nextSpeaker);
//                nextSpeaker++;
//            } else {
//                speaker = 2;
//            }
//
//            result.add(
//                    Utterance.create(
//                            meetingId,
//                            speaker,
//                            d.text(),
//                            order++,
//                            d.startTime(),
//                            d.endTime()
//                    )
//            );
//        }
//
//        return result;
//    }
}
