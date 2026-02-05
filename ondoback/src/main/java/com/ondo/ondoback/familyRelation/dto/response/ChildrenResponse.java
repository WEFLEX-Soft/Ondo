package com.ondo.ondoback.familyRelation.dto.response;

import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@AllArgsConstructor
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class ChildrenResponse {

    private Long childId;
    private String childName;
    private Integer grade;
    private String roomName;
    private Integer studentNumber;
    private String teacherName;
    private Long parentId;
    private String profileImageUrl;

    public static ChildrenResponse of(Long childId, String childName, Integer grade, String roomName, Integer studentNumber, String teacherName, Long parentId, String profileImageUrl) {
        return new ChildrenResponse(childId, childName, grade, roomName, studentNumber, teacherName, parentId, profileImageUrl);
    }
}
