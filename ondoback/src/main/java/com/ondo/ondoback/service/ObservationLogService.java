package com.ondo.ondoback.service;

import com.ondo.ondoback.domain.ObservationLog;
import com.ondo.ondoback.dto.request.ObservationLogCreateRequest;
import com.ondo.ondoback.dto.request.ObservationLogUpdateRequest;

public interface ObservationLogService {
    ObservationLog writeObservation(Long teacherId, Long studentId, ObservationLogCreateRequest req);
    ObservationLog updateObservation(Long teacherId, Long studentId, Long logId, ObservationLogUpdateRequest req);
    void deleteObservation(Long teacherId, Long studentId, Long logId);
}
