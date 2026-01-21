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

    @Override
    public long save(MultipartFile file, String memo) {

        // 새 파일명 생성 (날짜, UUID)
        String originalName = file.getOriginalFilename();
        String datePath = LocalDate.now()
                .format(DateTimeFormatter.ofPattern("yyyy-MM-dd"));
        String newFileName = datePath + "_" + UUID.randomUUID() + ".webm";

        // S3 key 구성 (S3에 저장되는 이름)
        String s3Key = "records/" + newFileName;

        // S3 업로드 (TODO: S3 연동 시 활성화)
        // s3Uploader.upload(file, s3Key);

        // DB 저장
        Meeting meeting = Meeting.create(memo, originalName, s3Key);

        Meeting saved = repo.save(meeting);
        return saved.getId();
    }
}
