package com.ondo.ondoback.service;

import com.ondo.ondoback.dto.request.CreateClassRequest;
import com.ondo.ondoback.dto.response.ClassStudentsResponse;
import com.ondo.ondoback.dto.response.ClassroomResponse;
import com.ondo.ondoback.dto.response.MyClassroomsResponse;

import java.util.List;

public interface ClassService {
    MyClassroomsResponse getMyClassrooms(Long myId, String role);

    ClassroomResponse createClassroom(Long teacherId, CreateClassRequest dto);

    List<ClassStudentsResponse> getClassStudents(Long myId, Long classId);
}
