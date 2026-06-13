package com.ats.talentforge.mapper;

import com.ats.talentforge.dto.response.ApplicationResponse;
import com.ats.talentforge.dto.response.JobResponse;
import com.ats.talentforge.dto.response.UserResponse;
import com.ats.talentforge.entity.Application;
import com.ats.talentforge.entity.Job;
import com.ats.talentforge.entity.User;
import org.springframework.stereotype.Component;

@Component
public class EntityMapper {

    public UserResponse toUserResponse(User user) {
        return UserResponse.builder()
                .id(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .role(user.getRole())
                .createdAt(user.getCreatedAt())
                .build();
    }

    public JobResponse toJobResponse(Job job) {
        int appCount = job.getApplications() != null ? job.getApplications().size() : 0;
        return JobResponse.builder()
                .id(job.getId())
                .title(job.getTitle())
                .description(job.getDescription())
                .location(job.getLocation())
                .salary(job.getSalary())
                .skills(job.getSkills())
                .jobType(job.getJobType())
                .active(job.isActive())
                .recruiterId(job.getRecruiter().getId())
                .recruiterName(job.getRecruiter().getName())
                .applicationCount(appCount)
                .createdAt(job.getCreatedAt())
                .build();
    }

    public ApplicationResponse toApplicationResponse(Application app) {
        return ApplicationResponse.builder()
                .id(app.getId())
                .candidateId(app.getCandidate().getId())
                .candidateName(app.getCandidate().getName())
                .candidateEmail(app.getCandidate().getEmail())
                .jobId(app.getJob().getId())
                .jobTitle(app.getJob().getTitle())
                .jobLocation(app.getJob().getLocation())
                .status(app.getStatus())
                .coverLetter(app.getCoverLetter())
                .resumeUrl(app.getResumeUrl())
                .appliedAt(app.getAppliedAt())
                .build();
    }
}
