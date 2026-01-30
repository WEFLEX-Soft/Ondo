package com.ondo.ondoback.service;

import com.ondo.ondoback.domain.MeetingUtterance;

import java.util.List;
import java.util.Optional;

public interface MeetingSummaryService {

    void summaryMeeting(Long meetingId, List<MeetingUtterance> utterances);
}
