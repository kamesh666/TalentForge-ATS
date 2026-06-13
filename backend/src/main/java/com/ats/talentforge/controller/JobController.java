package com.ats.talentforge.controller;

import com.ats.talentforge.dto.request.JobRequest;
import com.ats.talentforge.dto.response.ApiResponse;
import com.ats.talentforge.dto.response.JobResponse;
import com.ats.talentforge.service.interfaces.JobService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/jobs")
@CrossOrigin(origins = "*", maxAge = 3600)
public class JobController {

    @Autowired
    private JobService jobService;

    @PostMapping
    public ResponseEntity<ApiResponse<JobResponse>> createJob(
            @Valid @RequestBody JobRequest request,
            Authentication auth) {
        JobResponse job = jobService.createJob(request, auth.getName());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Job created successfully", job));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<JobResponse>> updateJob(
            @PathVariable Long id,
            @Valid @RequestBody JobRequest request,
            Authentication auth) {
        JobResponse job = jobService.updateJob(id, request, auth.getName());
        return ResponseEntity.ok(ApiResponse.success("Job updated successfully", job));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteJob(@PathVariable Long id, Authentication auth) {
        jobService.deleteJob(id, auth.getName());
        return ResponseEntity.ok(ApiResponse.success("Job deactivated successfully", null));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<JobResponse>> getJobById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success("Job fetched", jobService.getJobById(id)));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<JobResponse>>> getAllJobs(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String location) {
        List<JobResponse> jobs;
        if (keyword != null && !keyword.isBlank()) {
            jobs = jobService.searchJobs(keyword);
        } else if (location != null && !location.isBlank()) {
            jobs = jobService.getJobsByLocation(location);
        } else {
            jobs = jobService.getAllActiveJobs();
        }
        return ResponseEntity.ok(ApiResponse.success("Jobs fetched", jobs));
    }

    @GetMapping("/my-jobs")
    public ResponseEntity<ApiResponse<List<JobResponse>>> getMyJobs(Authentication auth) {
        List<JobResponse> jobs = jobService.getJobsByRecruiter(auth.getName());
        return ResponseEntity.ok(ApiResponse.success("Your jobs fetched", jobs));
    }
}
