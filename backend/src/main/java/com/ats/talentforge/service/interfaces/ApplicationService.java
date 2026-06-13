package com.ats.talentforge.service.interfaces;

import com.ats.talentforge.dto.request.ApplicationRequest;
import com.ats.talentforge.dto.request.StatusUpdateRequest;
import com.ats.talentforge.dto.response.ApplicationResponse;
import com.ats.talentforge.enums.ApplicationStatus;

import java.util.List;

public interface ApplicationService {
    ApplicationResponse applyForJob(Long jobId, ApplicationRequest request, String candidateEmail);
    List<ApplicationResponse> getMyApplications(String candidateEmail);
    List<ApplicationResponse> getApplicationsForJob(Long jobId, String recruiterEmail);
    ApplicationResponse updateStatus(Long applicationId, StatusUpdateRequest request, String recruiterEmail);
    void withdrawApplication(Long applicationId, String candidateEmail);
}
