package com.ats.talentforge.service.impl;

import com.ats.talentforge.dto.request.JobRequest;
import com.ats.talentforge.dto.response.JobResponse;
import com.ats.talentforge.entity.Job;
import com.ats.talentforge.entity.User;
import com.ats.talentforge.exception.ResourceNotFoundException;
import com.ats.talentforge.exception.UnauthorizedException;
import com.ats.talentforge.mapper.EntityMapper;
import com.ats.talentforge.repository.JobRepository;
import com.ats.talentforge.repository.UserRepository;
import com.ats.talentforge.service.interfaces.JobService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class JobServiceImpl implements JobService {

    @Autowired
    private JobRepository jobRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private EntityMapper mapper;

    @Override
    @Transactional
    public JobResponse createJob(JobRequest request, String recruiterEmail) {
        User recruiter = userRepository.findByEmail(recruiterEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Recruiter not found"));

        Job job = Job.builder()
                .title(request.getTitle())
                .description(request.getDescription())
                .location(request.getLocation())
                .salary(request.getSalary())
                .skills(request.getSkills())
                .jobType(request.getJobType())
                .active(true)
                .recruiter(recruiter)
                .build();

        return mapper.toJobResponse(jobRepository.save(job));
    }

    @Override
    @Transactional
    public JobResponse updateJob(Long jobId, JobRequest request, String recruiterEmail) {
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Job", jobId));

        if (!job.getRecruiter().getEmail().equals(recruiterEmail)) {
            throw new UnauthorizedException("You are not authorized to update this job");
        }

        job.setTitle(request.getTitle());
        job.setDescription(request.getDescription());
        job.setLocation(request.getLocation());
        job.setSalary(request.getSalary());
        job.setSkills(request.getSkills());
        job.setJobType(request.getJobType());

        return mapper.toJobResponse(jobRepository.save(job));
    }

    @Override
    @Transactional
    public void deleteJob(Long jobId, String recruiterEmail) {
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Job", jobId));

        if (!job.getRecruiter().getEmail().equals(recruiterEmail)) {
            throw new UnauthorizedException("You are not authorized to delete this job");
        }

        job.setActive(false);
        jobRepository.save(job);
    }

    @Override
    public JobResponse getJobById(Long jobId) {
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Job", jobId));
        return mapper.toJobResponse(job);
    }

    @Override
    public List<JobResponse> getAllActiveJobs() {
        return jobRepository.findByActiveTrue().stream()
                .map(mapper::toJobResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<JobResponse> getJobsByRecruiter(String recruiterEmail) {
        User recruiter = userRepository.findByEmail(recruiterEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Recruiter not found"));
        return jobRepository.findByRecruiter(recruiter).stream()
                .map(mapper::toJobResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<JobResponse> searchJobs(String keyword) {
        return jobRepository.searchJobs(keyword).stream()
                .map(mapper::toJobResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<JobResponse> getJobsByLocation(String location) {
        return jobRepository.findByLocationContainingIgnoreCase(location).stream()
                .map(mapper::toJobResponse)
                .collect(Collectors.toList());
    }
}
