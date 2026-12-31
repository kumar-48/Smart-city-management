package com.smartcity.app.service.impl;

import com.smartcity.app.dto.FeedbackDtos.*;
import com.smartcity.app.dto.PageResponse;
import com.smartcity.app.entity.Complaint;
import com.smartcity.app.entity.Feedback;
import com.smartcity.app.entity.Role;
import com.smartcity.app.entity.User;
import com.smartcity.app.exception.ResourceNotFoundException;
import com.smartcity.app.repository.ComplaintRepository;
import com.smartcity.app.repository.FeedbackRepository;
import com.smartcity.app.repository.UserRepository;
import com.smartcity.app.security.CustomUserDetails;
import com.smartcity.app.service.FeedbackService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class FeedbackServiceImpl implements FeedbackService {

    private final FeedbackRepository feedbackRepository;
    private final UserRepository userRepository;
    private final ComplaintRepository complaintRepository;

    public FeedbackServiceImpl(
            FeedbackRepository feedbackRepository,
            UserRepository userRepository,
            ComplaintRepository complaintRepository
    ) {
        this.feedbackRepository = feedbackRepository;
        this.userRepository = userRepository;
        this.complaintRepository = complaintRepository;
    }

    @Override
    @Transactional
    public FeedbackResponse create(CreateFeedbackRequest request, CustomUserDetails currentUser) {
        User citizen = userRepository.findById(currentUser.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Feedback feedback = new Feedback();
        feedback.setCitizen(citizen);
        feedback.setRating(request.rating());
        feedback.setComment(request.comment() != null && !request.comment().isBlank() ? request.comment().trim() : null);

        if (request.complaintId() != null) {
            Complaint complaint = complaintRepository.findByIdWithDetails(request.complaintId())
                    .orElseThrow(() -> new ResourceNotFoundException("Complaint not found with id: " + request.complaintId()));
            if (currentUser.getRole() == Role.CITIZEN && !complaint.getCitizen().getId().equals(currentUser.getId())) {
                throw new AccessDeniedException("You can only submit feedback for your own complaints");
            }
            feedback.setComplaint(complaint);
        }

        return toResponse(feedbackRepository.save(feedback));
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<FeedbackResponse> getAll(int page, int size, CustomUserDetails currentUser) {
        Pageable pageable = PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 100));
        Long citizenIdFilter = currentUser.getRole() == Role.CITIZEN ? currentUser.getId() : null;
        Page<Feedback> result = feedbackRepository.findAllWithDetails(citizenIdFilter, pageable);
        return PageResponse.from(result.map(this::toResponse));
    }

    private FeedbackResponse toResponse(Feedback f) {
        return new FeedbackResponse(
                f.getId(),
                f.getCitizen().getId(),
                f.getCitizen().getFullName(),
                f.getComplaint() != null ? f.getComplaint().getId() : null,
                f.getComplaint() != null ? f.getComplaint().getTrackingId() : null,
                f.getComplaint() != null ? f.getComplaint().getTitle() : null,
                f.getRating(),
                f.getComment(),
                f.getCreatedAt()
        );
    }
}
