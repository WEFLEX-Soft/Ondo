package com.ondo.ondoback.selfIntro.dto;

import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
public class SelfIntroOrderRequest {
    private List<Long> orderedIds;
}
