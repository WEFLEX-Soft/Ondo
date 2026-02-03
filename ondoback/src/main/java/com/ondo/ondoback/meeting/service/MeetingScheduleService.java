package com.ondo.ondoback.meeting.service;

import com.ondo.ondoback.meeting.dto.request.MeetingScheduleRequest;
import com.ondo.ondoback.meeting.dto.response.MeetingScheduleResponse;

import java.util.List;

public interface MeetingScheduleService {

    void createSchedule(MeetingScheduleRequest request);

    List<MeetingScheduleResponse> getSchedules(Long teacherId);
    List<MeetingScheduleResponse> getTodaySchedules(Long parentId);

    void updateSchedule(Long scheduleId, MeetingScheduleRequest request);

    void deleteSchedule(Long scheduleId);

}
