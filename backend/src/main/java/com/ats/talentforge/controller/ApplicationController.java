package com.ats.talentforge.controller;

import com.ats.talentforge.dto.request.ApplicationRequest;
import com.ats.talentforge.dto.request.StatusUpdateRequest;
import com.ats.talentforge.dto.response.ApiResponse;
import com.ats.talentforge.dto.response.ApplicationResponse;
import com.ats.talentforge.service.interfaces.ApplicationService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/applications")
@CrossOrigin(origins = "*", maxAge = 3600)
public class ApplicationController {

    @Autowired
    private ApplicationService applicationService;

    @PostMapping("/jobs/{jobId}")
    public ResponseEntity<ApiResponse<ApplicationResponse>> apply(
            @PathVariable Long jobId,
            @RequestBody ApplicationRequest request,
            Authentication auth) {
        ApplicationResponse response = applicationService.applyForJob(jobId, request, auth.getName());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Application submitted successfully", response));
    }

    @GetMapping("/my")
    public ResponseEntity<ApiResponse<List<ApplicationResponse>>> getMyApplications(Authentication auth) {
        List<ApplicationResponse> applications = applicationService.getMyApplications(auth.getName());
        return ResponseEntity.ok(ApiResponse.success("Applications fetched", applications));
    }

    @GetMapping("/jobs/{jobId}")
    public ResponseEntity<ApiResponse<List<ApplicationResponse>>> getApplicationsForJob(
            @PathVariable Long jobId,
            Authentication auth) {
        List<ApplicationResponse> applications = applicationService.getApplicationsForJob(jobId, auth.getName());
        return ResponseEntity.ok(ApiResponse.success("Applications fetched", applications));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<ApiResponse<ApplicationResponse>> updateStatus(
            @PathVariable Long id,
            @Valid @RequestBody StatusUpdateRequest request,
            Authentication auth) {
        ApplicationResponse response = applicationService.updateStatus(id, request, auth.getName());
        return ResponseEntity.ok(ApiResponse.success("Status updated successfully", response));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> withdraw(@PathVariable Long id, Authentication auth) {
        applicationService.withdrawApplication(id, auth.getName());
        return ResponseEntity.ok(ApiResponse.success("Application withdrawn", null));
    }
}
