package com.ondo.ondoback.meeting;

import org.springframework.web.multipart.MultipartFile;

public interface MeetingService {

    public long save(MultipartFile file, String memo);

}
