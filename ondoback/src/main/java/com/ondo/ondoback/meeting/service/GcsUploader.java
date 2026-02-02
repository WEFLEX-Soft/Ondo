package com.ondo.ondoback.meeting.service;

import com.google.cloud.storage.BlobInfo;
import com.google.cloud.storage.Storage;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.io.File;
import java.nio.file.Files;

@Service
@RequiredArgsConstructor
public class GcsUploader {

    private final Storage storage;

    private String bucketName = "ondo-stt-bucket";// 구글에서 파일 저장할 버킷 이름

    public String upload(File file, String objectName) throws Exception {

        BlobInfo blobInfo = BlobInfo.newBuilder(bucketName, objectName).build();

        storage.create(
                blobInfo,
                Files.readAllBytes(file.toPath())
        );

        return "gs://" + bucketName + "/" + objectName;
    }
}

