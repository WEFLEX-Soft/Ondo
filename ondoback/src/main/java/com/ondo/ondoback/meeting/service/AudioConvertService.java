package com.ondo.ondoback.meeting.service;

import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;

public interface AudioConvertService {

    // webm 임시로 저장해두기
    File saveTempWebm(MultipartFile file) throws IOException;

    // 임시로 저장해둔 webm을 wav로 변환
    File convertWebmToWav(File webmFile)
            throws IOException, InterruptedException;
}

