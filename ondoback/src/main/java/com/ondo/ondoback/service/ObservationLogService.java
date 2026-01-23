package com.ondo.ondoback.service;

import com.ondo.ondoback.domain.ObservationLog;
import com.ondo.ondoback.dto.request.ObservationLogCreateRequest;

public interface ObservationLogService {
    ObservationLog writeObservation(Long teacherId, Long studentId, ObservationLogCreateRequest req);
}
