package com.ondo.ondoback.meeting;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class MeetingServiceImpl implements MeetingService {

    private final MeetingRepository repo;
    private final S3Uploader s3Uploader;  // S3 업로더 추가

    @Override
    public long save(MultipartFile file, String memo) {
        // 파일명 생성
        String s3Key = "records/" + newFileName;

        // S3에 실제 파일 업로드
        s3Uploader.upload(file, s3Key);

        // DB에 메타데이터 저장
        Meeting meeting = Meeting.create(memo, originalName, s3Key);
        return repo.save(meeting).getId();
    }
}
