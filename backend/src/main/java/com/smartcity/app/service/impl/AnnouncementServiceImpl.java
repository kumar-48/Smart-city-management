package com.smartcity.app.service.impl;

import com.smartcity.app.dto.AnnouncementDtos.*;
import com.smartcity.app.dto.PageResponse;
import com.smartcity.app.entity.Announcement;
import com.smartcity.app.entity.Priority;
import com.smartcity.app.entity.User;
import com.smartcity.app.exception.ResourceNotFoundException;
import com.smartcity.app.repository.AnnouncementRepository;
import com.smartcity.app.repository.UserRepository;
import com.smartcity.app.security.CustomUserDetails;
import com.smartcity.app.service.AnnouncementService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AnnouncementServiceImpl implements AnnouncementService {

    private final AnnouncementRepository announcementRepository;
    private final UserRepository userRepository;

    public AnnouncementServiceImpl(AnnouncementRepository announcementRepository, UserRepository userRepository) {
        this.announcementRepository = announcementRepository;
        this.userRepository = userRepository;
    }

    @Override
    @Transactional
    public AnnouncementResponse create(AnnouncementRequest request, CustomUserDetails currentUser) {
        User admin = userRepository.findById(currentUser.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Announcement announcement = new Announcement();
        announcement.setTitle(request.title().trim());
        announcement.setContent(request.content().trim());
        announcement.setCategory(request.category() != null && !request.category().isBlank() ? request.category().trim() : "General");
        announcement.setPriority(request.priority() != null ? request.priority() : Priority.MEDIUM);
        announcement.setActive(request.active() == null || request.active());
        announcement.setExpiresAt(request.expiresAt());
        announcement.setPublishedBy(admin);

        return toResponse(announcementRepository.save(announcement));
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<AnnouncementResponse> getAll(boolean activeOnly, String category, int page, int size) {
        Pageable pageable = PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 100));
        Page<Announcement> result = announcementRepository.findAnnouncements(
                activeOnly, category == null ? null : category.trim(), pageable
        );
        return PageResponse.from(result.map(this::toResponse));
    }

    @Override
    @Transactional
    public AnnouncementResponse update(Long id, AnnouncementRequest request) {
        Announcement announcement = announcementRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Announcement not found with id: " + id));

        announcement.setTitle(request.title().trim());
        announcement.setContent(request.content().trim());
        announcement.setCategory(request.category() != null && !request.category().isBlank() ? request.category().trim() : "General");
        if (request.priority() != null) {
            announcement.setPriority(request.priority());
        }
        if (request.active() != null) {
            announcement.setActive(request.active());
        }
        announcement.setExpiresAt(request.expiresAt());

        return toResponse(announcementRepository.save(announcement));
    }

    @Override
    @Transactional
    public void delete(Long id) {
        Announcement announcement = announcementRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Announcement not found with id: " + id));
        announcementRepository.delete(announcement);
    }

    private AnnouncementResponse toResponse(Announcement a) {
        return new AnnouncementResponse(
                a.getId(),
                a.getTitle(),
                a.getContent(),
                a.getCategory(),
                a.getPriority(),
                a.isActive(),
                a.getPublishedBy() != null ? a.getPublishedBy().getFullName() : "City Administration",
                a.getExpiresAt(),
                a.getCreatedAt(),
                a.getUpdatedAt()
        );
    }
}
