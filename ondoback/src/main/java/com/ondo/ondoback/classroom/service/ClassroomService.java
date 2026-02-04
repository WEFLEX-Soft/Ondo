package com.ondo.ondoback.classroom.service;

import com.ondo.ondoback.classroom.dto.request.CreateClassRequest;
import com.ondo.ondoback.classroom.dto.response.ClassroomResponse;
import com.ondo.ondoback.classroom.dto.response.OndoStudentResponse;
import com.ondo.ondoback.classroom.dto.response.SimpleStudentResponse;

import java.util.List;

public interface ClassroomService {
    List<ClassroomResponse> getClassrooms(Long teacherId);

    ClassroomResponse createClassroom(Long teacherId, CreateClassRequest dto);

    List<SimpleStudentResponse> getStudentsInTargetClassroom(Long teacherId, Long classroomId);

    List<OndoStudentResponse> todayOndo(Long classroomId, Long myId);
}
