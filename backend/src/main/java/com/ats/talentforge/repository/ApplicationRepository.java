package com.ats.talentforge.repository;

import com.ats.talentforge.entity.Application;
import com.ats.talentforge.entity.Job;
import com.ats.talentforge.entity.User;
import com.ats.talentforge.enums.ApplicationStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ApplicationRepository extends JpaRepository<Application, Long> {
    List<Application> findByCandidate(User candidate);
    List<Application> findByJob(Job job);
    List<Application> findByJobAndStatus(Job job, ApplicationStatus status);
    Optional<Application> findByCandidateAndJob(User candidate, Job job);
    boolean existsByCandidateAndJob(User candidate, Job job);
    long countByJob(Job job);
    long countByStatus(ApplicationStatus status);
}
