package com.ondo.ondoback.classroom.dto.request;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class CreateClassRequest {
    String name;
    Integer year;
    String description;
    Integer grade;
}
