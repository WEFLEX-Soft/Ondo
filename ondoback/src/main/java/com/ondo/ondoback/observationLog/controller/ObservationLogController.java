package com.ondo.ondoback.observationLog.controller;

import com.ondo.ondoback._global.ApiResponse;
import com.ondo.ondoback._global.common.constant.ApiPath;
import com.ondo.ondoback.auth.dto.CustomUserDetails;
import com.ondo.ondoback.observationLog.dto.request.ObservationLogCreateRequest;
import com.ondo.ondoback.observationLog.dto.request.ObservationLogUpdateRequest;
import com.ondo.ondoback.observationLog.dto.response.ObservationLogResponse;
import com.ondo.ondoback.observationLog.service.ObservationLogService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "ObservationLog", description = "학생 관찰 기록 관련 API")
@Slf4j
@RestController
@RequestMapping(ApiPath.PATH + "/obsLog")
@RequiredArgsConstructor
public class ObservationLogController {

    private final ObservationLogService observationLogService;

    @GetMapping("/{studentId}")
    public ApiResponse<List<ObservationLogResponse>> observationInfo(@PathVariable Long studentId, Authentication authentication) {
        CustomUserDetails customUserDetails = (CustomUserDetails) authentication.getPrincipal();
        Long myId = customUserDetails.getMemberId();
        List<ObservationLogResponse> data = observationLogService.getStudentObservationLogs(myId, studentId);
        return ApiResponse.ok(data);
    }

    @PostMapping("/{studentId}")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<ObservationLogResponse> writeObservationInfo(@PathVariable Long studentId, @RequestBody @Valid ObservationLogCreateRequest req, Authentication authentication) {
        CustomUserDetails customUserDetails = (CustomUserDetails) authentication.getPrincipal();
        Long myId = customUserDetails.getMemberId();
        ObservationLogResponse data = observationLogService.writeObservation(myId, studentId, req);
        return ApiResponse.created(data);
    }

    @PatchMapping("/{studentId}/{logId}")
    public ApiResponse<ObservationLogResponse> updateObservationInfo(
            @PathVariable Long studentId,
            @PathVariable Long logId,
            @RequestBody @Valid ObservationLogUpdateRequest req,
            Authentication authentication
    ) {
        CustomUserDetails customUserDetails = (CustomUserDetails) authentication.getPrincipal();
        Long myId = customUserDetails.getMemberId();
        ObservationLogResponse data = observationLogService.updateObservation(myId, studentId, logId, req);
        return ApiResponse.ok(data);
    }

    @DeleteMapping("/{studentId}/{logId}")
    public ApiResponse<Void> deleteObservationInfo(
            @PathVariable Long studentId,
            @PathVariable Long logId,
            Authentication authentication
    ) {
        CustomUserDetails customUserDetails = (CustomUserDetails) authentication.getPrincipal();
        Long myId = customUserDetails.getMemberId();

        observationLogService.deleteObservation(myId, studentId, logId);
        return ApiResponse.ok(null);
    }
}
