package com.ondo.ondoback.meeting.service;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.BufferedReader;
import java.io.File;
import java.io.IOException;
import java.io.InputStreamReader;

@Service
public class AudioConvertServiceImpl implements AudioConvertService {

    @Override
    public File saveTempWebm(MultipartFile file) throws IOException {
        File webm = File.createTempFile("audio_", ".webm");
        file.transferTo(webm);
        return webm;
    }

    @Override
    public File convertWebmToWav(File webmFile)
            throws IOException, InterruptedException {

        File wavFile = File.createTempFile("audio_", ".wav");

        ProcessBuilder pb = new ProcessBuilder(
                "ffmpeg",
                "-y",
                "-i", webmFile.getAbsolutePath(),
                "-ac", "1",
                "-ar", "16000",
                wavFile.getAbsolutePath()
        );

        pb.redirectErrorStream(true);
        Process process = pb.start();

        try (BufferedReader r =
                     new BufferedReader(new InputStreamReader(process.getInputStream()))) {
            while (r.readLine() != null) {
            }
        }

        if (process.waitFor() != 0) {
            throw new RuntimeException("ffmpeg 변환 실패");
        }

        return wavFile;
    }
}


