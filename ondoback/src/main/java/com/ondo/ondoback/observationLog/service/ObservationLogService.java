package com.ondo.ondoback.observationLog.service;

import com.ondo.ondoback.observationLog.dto.request.ObservationLogCreateRequest;
import com.ondo.ondoback.observationLog.dto.request.ObservationLogUpdateRequest;
import com.ondo.ondoback.observationLog.dto.response.ObservationLogResponse;

import java.util.List;

public interface ObservationLogService {

    List<ObservationLogResponse> getStudentObservationLogs(Long teacherId, Long studentId);

    ObservationLogResponse writeObservation(Long teacherId, Long studentId, ObservationLogCreateRequest req);

    ObservationLogResponse updateObservation(Long teacherId, Long studentId, Long logId, ObservationLogUpdateRequest req);

    void deleteObservation(Long teacherId, Long studentId, Long logId);
}
