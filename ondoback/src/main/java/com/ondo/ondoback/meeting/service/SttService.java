package com.ondo.ondoback.meeting.service;

import com.google.cloud.speech.v1.WordInfo;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

public interface SttService {

    /**
     * STT 변환
     *
     * @param meetingId 상담 ID
     * @param file      음성 파일
     * @return 변환된 텍스트
     */
    List<WordInfo> convert(Long meetingId, MultipartFile file);
}

