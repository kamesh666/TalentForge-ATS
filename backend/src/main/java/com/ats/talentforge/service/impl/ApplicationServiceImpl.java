package com.ats.talentforge.service.impl;

import com.ats.talentforge.dto.request.ApplicationRequest;
import com.ats.talentforge.dto.request.StatusUpdateRequest;
import com.ats.talentforge.dto.response.ApplicationResponse;
import com.ats.talentforge.entity.Application;
import com.ats.talentforge.entity.Job;
import com.ats.talentforge.entity.User;
import com.ats.talentforge.enums.ApplicationStatus;
import com.ats.talentforge.exception.DuplicateResourceException;
import com.ats.talentforge.exception.ResourceNotFoundException;
import com.ats.talentforge.exception.UnauthorizedException;
import com.ats.talentforge.mapper.EntityMapper;
import com.ats.talentforge.repository.ApplicationRepository;
import com.ats.talentforge.repository.JobRepository;
import com.ats.talentforge.repository.UserRepository;
import com.ats.talentforge.service.interfaces.ApplicationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class ApplicationServiceImpl implements ApplicationService {

    @Autowired
    private ApplicationRepository applicationRepository;

    @Autowired
    private JobRepository jobRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private EntityMapper mapper;

    @Override
    @Transactional
    public ApplicationResponse applyForJob(Long jobId, ApplicationRequest request, String candidateEmail) {
        User candidate = userRepository.findByEmail(candidateEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Candidate not found"));

        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Job", jobId));

        if (!job.isActive()) {
            throw new UnauthorizedException("This job is no longer accepting applications");
        }

        if (applicationRepository.existsByCandidateAndJob(candidate, job)) {
            throw new DuplicateResourceException("You have already applied for this job");
        }

        Application application = Application.builder()
                .candidate(candidate)
                .job(job)
                .status(ApplicationStatus.APPLIED)
                .coverLetter(request.getCoverLetter())
                .resumeUrl(request.getResumeUrl())
                .build();

        return mapper.toApplicationResponse(applicationRepository.save(application));
    }

    @Override
    public List<ApplicationResponse> getMyApplications(String candidateEmail) {
        User candidate = userRepository.findByEmail(candidateEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Candidate not found"));

        return applicationRepository.findByCandidate(candidate).stream()
                .map(mapper::toApplicationResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<ApplicationResponse> getApplicationsForJob(Long jobId, String recruiterEmail) {
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Job", jobId));

        if (!job.getRecruiter().getEmail().equals(recruiterEmail)) {
            throw new UnauthorizedException("You are not authorized to view applications for this job");
        }

        return applicationRepository.findByJob(job).stream()
                .map(mapper::toApplicationResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public ApplicationResponse updateStatus(Long applicationId, StatusUpdateRequest request, String recruiterEmail) {
        Application application = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new ResourceNotFoundException("Application", applicationId));

        if (!application.getJob().getRecruiter().getEmail().equals(recruiterEmail)) {
            throw new UnauthorizedException("You are not authorized to update this application status");
        }

        application.setStatus(request.getStatus());
        return mapper.toApplicationResponse(applicationRepository.save(application));
    }

    @Override
    @Transactional
    public void withdrawApplication(Long applicationId, String candidateEmail) {
        Application application = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new ResourceNotFoundException("Application", applicationId));

        if (!application.getCandidate().getEmail().equals(candidateEmail)) {
            throw new UnauthorizedException("You are not authorized to withdraw this application");
        }

        applicationRepository.delete(application);
    }
}
