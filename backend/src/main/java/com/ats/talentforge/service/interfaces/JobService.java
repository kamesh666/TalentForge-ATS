package com.ats.talentforge.service.interfaces;

import com.ats.talentforge.dto.request.JobRequest;
import com.ats.talentforge.dto.response.JobResponse;

import java.util.List;

public interface JobService {
    JobResponse createJob(JobRequest request, String recruiterEmail);
    JobResponse updateJob(Long jobId, JobRequest request, String recruiterEmail);
    void deleteJob(Long jobId, String recruiterEmail);
    JobResponse getJobById(Long jobId);
    List<JobResponse> getAllActiveJobs();
    List<JobResponse> getJobsByRecruiter(String recruiterEmail);
    List<JobResponse> searchJobs(String keyword);
    List<JobResponse> getJobsByLocation(String location);
}
