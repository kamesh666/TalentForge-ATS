package com.ats.talentforge.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class JobResponse {
    private Long id;
    private String title;
    private String description;
    private String location;
    private Double salary;
    private String skills;
    private String jobType;
    private boolean active;
    private Long recruiterId;
    private String recruiterName;
    private int applicationCount;
    private LocalDateTime createdAt;
}
