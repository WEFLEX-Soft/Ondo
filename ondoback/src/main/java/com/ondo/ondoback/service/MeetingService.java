package com.ondo.ondoback.service;

import org.springframework.web.multipart.MultipartFile;

public interface MeetingService {

    public long save(MultipartFile file, String memo);

}
