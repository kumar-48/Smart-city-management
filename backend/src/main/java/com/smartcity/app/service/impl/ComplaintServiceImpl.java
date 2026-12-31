package com.smartcity.app.service.impl;

import com.smartcity.app.dto.ComplaintDtos.*;
import com.smartcity.app.dto.PageResponse;
import com.smartcity.app.entity.*;
import com.smartcity.app.exception.BadRequestException;
import com.smartcity.app.exception.ResourceNotFoundException;
import com.smartcity.app.repository.*;
import com.smartcity.app.security.CustomUserDetails;
import com.smartcity.app.service.ComplaintService;
import com.smartcity.app.util.TrackingIdGenerator;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Service
public class ComplaintServiceImpl implements ComplaintService {

    private static final Set<String> ALLOWED_SORTS = Set.of("createdAt", "updatedAt", "status", "priority", "category", "title");

    private static final Map<ComplaintCategory, String> CATEGORY_DEPT_CODES = Map.of(
            ComplaintCategory.WATER_SUPPLY, "WTR",
            ComplaintCategory.ELECTRICITY, "ELC",
            ComplaintCategory.STREET_LIGHTS, "ELC",
            ComplaintCategory.ROAD_DAMAGE, "RDS",
            ComplaintCategory.GARBAGE_COLLECTION, "WST",
            ComplaintCategory.DRAINAGE, "DRN",
            ComplaintCategory.PUBLIC_SAFETY, "SAF"
    );

    private final ComplaintRepository complaintRepository;
    private final ComplaintHistoryRepository historyRepository;
    private final UserRepository userRepository;
    private final DepartmentRepository departmentRepository;
    private final OfficerRepository officerRepository;

    public ComplaintServiceImpl(
            ComplaintRepository complaintRepository,
            ComplaintHistoryRepository historyRepository,
            UserRepository userRepository,
            DepartmentRepository departmentRepository,
            OfficerRepository officerRepository
    ) {
        this.complaintRepository = complaintRepository;
        this.historyRepository = historyRepository;
        this.userRepository = userRepository;
        this.departmentRepository = departmentRepository;
        this.officerRepository = officerRepository;
    }

    @Override
    @Transactional
    public ComplaintResponse create(CreateComplaintRequest request, CustomUserDetails currentUser) {
        User citizen = userRepository.findById(currentUser.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        String trackingId = generateUniqueTrackingId();

        Complaint complaint = new Complaint();
        complaint.setTrackingId(trackingId);
        complaint.setTitle(request.title().trim());
        complaint.setDescription(request.description().trim());
        complaint.setCategory(request.category());
        complaint.setPriority(request.priority() != null ? request.priority() : Priority.MEDIUM);
        complaint.setStatus(ComplaintStatus.SUBMITTED);
        complaint.setLocation(request.location().trim());
        complaint.setImageUrl(request.imageUrl() != null && !request.imageUrl().isBlank() ? request.imageUrl().trim() : null);
        complaint.setCitizen(citizen);

        // Auto-route to matching department if configured
        String deptCode = CATEGORY_DEPT_CODES.get(request.category());
        if (deptCode != null) {
            departmentRepository.findByCodeIgnoreCase(deptCode).ifPresent(complaint::setDepartment);
        }

        Complaint saved = complaintRepository.save(complaint);

        ComplaintHistory history = new ComplaintHistory();
        history.setComplaint(saved);
        history.setPreviousStatus(null);
        history.setNewStatus(ComplaintStatus.SUBMITTED);
        history.setComment("Complaint submitted by citizen");
        history.setChangedBy(citizen);
        historyRepository.save(history);

        return toDetailResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<ComplaintResponse> getComplaints(
            ComplaintStatus status,
            ComplaintCategory category,
            Long departmentId,
            String search,
            int page,
            int size,
            String sortBy,
            String sortDir,
            CustomUserDetails currentUser
    ) {
        String safeSort = ALLOWED_SORTS.contains(sortBy) ? sortBy : "createdAt";
        Sort.Direction direction = "asc".equalsIgnoreCase(sortDir) ? Sort.Direction.ASC : Sort.Direction.DESC;
        Pageable pageable = PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 100), Sort.by(direction, safeSort));

        Long citizenIdFilter = null;
        Long officerIdFilter = null;
        Long effectiveDepartmentId = departmentId;

        if (currentUser.getRole() == Role.CITIZEN) {
            citizenIdFilter = currentUser.getId();
        } else if (currentUser.getRole() == Role.DEPARTMENT_OFFICER) {
            Officer officer = officerRepository.findByUserId(currentUser.getId()).orElse(null);
            if (officer == null) {
                return new PageResponse<>(List.of(), page, size, 0, 0, true, true);
            }
            officerIdFilter = officer.getId();
            if (effectiveDepartmentId == null && officer.getDepartment() != null) {
                effectiveDepartmentId = officer.getDepartment().getId();
            }
        }

        Page<Complaint> result = complaintRepository.searchComplaints(
                status,
                category,
                effectiveDepartmentId,
                citizenIdFilter,
                officerIdFilter,
                search == null ? null : search.trim(),
                pageable
        );

        return PageResponse.from(result.map(this::toSummaryResponse));
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<ComplaintResponse> getMyComplaints(
            ComplaintStatus status,
            String search,
            int page,
            int size,
            CustomUserDetails currentUser
    ) {
        Pageable pageable = PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 100), Sort.by(Sort.Direction.DESC, "createdAt"));

        Long citizenIdFilter = null;
        Long officerIdFilter = null;

        if (currentUser.getRole() == Role.DEPARTMENT_OFFICER) {
            Officer officer = officerRepository.findByUserId(currentUser.getId()).orElse(null);
            if (officer == null) {
                return new PageResponse<>(List.of(), page, size, 0, 0, true, true);
            }
            officerIdFilter = officer.getId();
        } else {
            citizenIdFilter = currentUser.getId();
        }

        Page<Complaint> result = complaintRepository.searchComplaints(
                status, null, null, citizenIdFilter, officerIdFilter,
                search == null ? null : search.trim(), pageable
        );
        return PageResponse.from(result.map(this::toSummaryResponse));
    }

    @Override
    @Transactional(readOnly = true)
    public ComplaintResponse getById(Long id, CustomUserDetails currentUser) {
        Complaint complaint = complaintRepository.findByIdWithDetails(id)
                .orElseThrow(() -> new ResourceNotFoundException("Complaint not found with id: " + id));
        verifyReadAccess(complaint, currentUser);
        return toDetailResponse(complaint);
    }

    @Override
    @Transactional(readOnly = true)
    public ComplaintResponse trackByTrackingId(String trackingId, CustomUserDetails currentUser) {
        Complaint complaint = complaintRepository.findByTrackingId(trackingId.trim().toUpperCase())
                .orElseThrow(() -> new ResourceNotFoundException("No complaint found with tracking ID: " + trackingId));
        verifyReadAccess(complaint, currentUser);
        return toDetailResponse(complaint);
    }

    @Override
    @Transactional
    public ComplaintResponse updateStatus(Long id, UpdateComplaintStatusRequest request, CustomUserDetails currentUser) {
        if (currentUser.getRole() == Role.CITIZEN) {
            throw new AccessDeniedException("Citizens cannot change complaint status");
        }

        Complaint complaint = complaintRepository.findByIdWithDetails(id)
                .orElseThrow(() -> new ResourceNotFoundException("Complaint not found with id: " + id));

        User actor = userRepository.findById(currentUser.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Actor user not found"));

        if (currentUser.getRole() == Role.DEPARTMENT_OFFICER) {
            Officer officer = officerRepository.findByUserId(currentUser.getId())
                    .orElseThrow(() -> new AccessDeniedException("Officer profile not found"));
            boolean assignedToOfficer = complaint.getAssignedOfficer() != null
                    && complaint.getAssignedOfficer().getId().equals(officer.getId());
            if (!assignedToOfficer) {
                throw new AccessDeniedException("You can only update complaints assigned to you");
            }
        }

        ComplaintStatus previousStatus = complaint.getStatus();

        // Admin can assign/reassign department & officer
        if (currentUser.getRole() == Role.ADMIN) {
            if (request.departmentId() != null) {
                Department dept = departmentRepository.findById(request.departmentId())
                        .orElseThrow(() -> new ResourceNotFoundException("Department not found with id: " + request.departmentId()));
                complaint.setDepartment(dept);
            }
            if (request.officerId() != null) {
                Officer officer = officerRepository.findByIdWithDetails(request.officerId())
                        .orElseThrow(() -> new ResourceNotFoundException("Officer not found with id: " + request.officerId()));
                complaint.setAssignedOfficer(officer);
                complaint.setDepartment(officer.getDepartment());
            }
        }

        complaint.setStatus(request.status());
        String comment = request.comment() != null && !request.comment().isBlank() ? request.comment().trim() : null;

        if (comment != null && (request.status() == ComplaintStatus.RESOLVED || request.status() == ComplaintStatus.REJECTED)) {
            complaint.setResolutionComment(comment);
        } else if (comment != null) {
            complaint.setResolutionComment(comment);
        }

        if (request.status() == ComplaintStatus.RESOLVED) {
            complaint.setResolvedAt(LocalDateTime.now());
        } else if (previousStatus == ComplaintStatus.RESOLVED && request.status() != ComplaintStatus.RESOLVED) {
            complaint.setResolvedAt(null);
        }

        if (request.status() == ComplaintStatus.ASSIGNED && complaint.getAssignedOfficer() == null) {
            throw new BadRequestException("Please select an officer when setting status to ASSIGNED");
        }

        Complaint saved = complaintRepository.save(complaint);

        ComplaintHistory history = new ComplaintHistory();
        history.setComplaint(saved);
        history.setPreviousStatus(previousStatus);
        history.setNewStatus(request.status());
        history.setComment(comment != null ? comment : "Status updated to " + request.status());
        history.setChangedBy(actor);
        historyRepository.save(history);

        return toDetailResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public PersonalComplaintStats getMyStats(CustomUserDetails currentUser) {
        if (currentUser.getRole() == Role.DEPARTMENT_OFFICER) {
            Officer officer = officerRepository.findByUserId(currentUser.getId()).orElse(null);
            if (officer == null) {
                return new PersonalComplaintStats(0, 0, 0, 0, 0, List.of());
            }
            long oid = officer.getId();
            long total = complaintRepository.countByAssignedOfficerId(oid);
            long pending = complaintRepository.countByAssignedOfficerIdAndStatus(oid, ComplaintStatus.SUBMITTED)
                    + complaintRepository.countByAssignedOfficerIdAndStatus(oid, ComplaintStatus.ASSIGNED);
            long inProgress = complaintRepository.countByAssignedOfficerIdAndStatus(oid, ComplaintStatus.IN_PROGRESS);
            long resolved = complaintRepository.countByAssignedOfficerIdAndStatus(oid, ComplaintStatus.RESOLVED);
            long rejected = complaintRepository.countByAssignedOfficerIdAndStatus(oid, ComplaintStatus.REJECTED);
            List<ComplaintResponse> recent = complaintRepository.findRecentByOfficerId(oid, PageRequest.of(0, 5))
                    .stream().map(this::toSummaryResponse).toList();
            return new PersonalComplaintStats(total, pending, inProgress, resolved, rejected, recent);
        }

        long cid = currentUser.getId();
        long total = complaintRepository.countByCitizenId(cid);
        long pending = complaintRepository.countByCitizenIdAndStatus(cid, ComplaintStatus.SUBMITTED)
                + complaintRepository.countByCitizenIdAndStatus(cid, ComplaintStatus.ASSIGNED);
        long inProgress = complaintRepository.countByCitizenIdAndStatus(cid, ComplaintStatus.IN_PROGRESS);
        long resolved = complaintRepository.countByCitizenIdAndStatus(cid, ComplaintStatus.RESOLVED);
        long rejected = complaintRepository.countByCitizenIdAndStatus(cid, ComplaintStatus.REJECTED);
        List<ComplaintResponse> recent = complaintRepository.findRecentByCitizenId(cid, PageRequest.of(0, 5))
                .stream().map(this::toSummaryResponse).toList();
        return new PersonalComplaintStats(total, pending, inProgress, resolved, rejected, recent);
    }

    @Override
    @Transactional
    public void delete(Long id, CustomUserDetails currentUser) {
        Complaint complaint = complaintRepository.findByIdWithDetails(id)
                .orElseThrow(() -> new ResourceNotFoundException("Complaint not found with id: " + id));

        if (currentUser.getRole() == Role.ADMIN) {
            complaintRepository.delete(complaint);
            return;
        }
        if (currentUser.getRole() == Role.CITIZEN
                && complaint.getCitizen().getId().equals(currentUser.getId())
                && complaint.getStatus() == ComplaintStatus.SUBMITTED) {
            complaintRepository.delete(complaint);
            return;
        }
        throw new AccessDeniedException("Only admins can delete processed complaints. Citizens may withdraw only SUBMITTED complaints.");
    }

    private void verifyReadAccess(Complaint complaint, CustomUserDetails currentUser) {
        if (currentUser.getRole() == Role.ADMIN) {
            return;
        }
        if (currentUser.getRole() == Role.CITIZEN && complaint.getCitizen().getId().equals(currentUser.getId())) {
            return;
        }
        if (currentUser.getRole() == Role.DEPARTMENT_OFFICER) {
            Officer officer = officerRepository.findByUserId(currentUser.getId()).orElse(null);
            if (officer != null) {
                boolean isAssigned = complaint.getAssignedOfficer() != null
                        && complaint.getAssignedOfficer().getId().equals(officer.getId());
                boolean sameDept = complaint.getDepartment() != null
                        && complaint.getDepartment().getId().equals(officer.getDepartment().getId());
                if (isAssigned || sameDept) {
                    return;
                }
            }
        }
        throw new AccessDeniedException("You do not have permission to view this complaint");
    }

    private String generateUniqueTrackingId() {
        String candidate;
        do {
            candidate = TrackingIdGenerator.generateComplaintTrackingId();
        } while (complaintRepository.existsByTrackingId(candidate));
        return candidate;
    }

    public ComplaintResponse toSummaryResponse(Complaint c) {
        return mapResponse(c, List.of());
    }

    private ComplaintResponse toDetailResponse(Complaint c) {
        List<ComplaintHistoryResponse> history = historyRepository.findByComplaintIdOrderByCreatedAtDesc(c.getId())
                .stream()
                .map(h -> new ComplaintHistoryResponse(
                        h.getId(),
                        h.getPreviousStatus(),
                        h.getNewStatus(),
                        h.getComment(),
                        h.getChangedBy() != null ? h.getChangedBy().getFullName() : "System",
                        h.getChangedBy() != null ? h.getChangedBy().getRole().name() : "SYSTEM",
                        h.getCreatedAt()
                ))
                .toList();
        return mapResponse(c, history);
    }

    private ComplaintResponse mapResponse(Complaint c, List<ComplaintHistoryResponse> history) {
        return new ComplaintResponse(
                c.getId(),
                c.getTrackingId(),
                c.getTitle(),
                c.getDescription(),
                c.getCategory(),
                c.getPriority(),
                c.getStatus(),
                c.getLocation(),
                c.getImageUrl(),
                c.getResolutionComment(),
                c.getCitizen().getId(),
                c.getCitizen().getFullName(),
                c.getCitizen().getEmail(),
                c.getDepartment() != null ? c.getDepartment().getId() : null,
                c.getDepartment() != null ? c.getDepartment().getName() : null,
                c.getAssignedOfficer() != null ? c.getAssignedOfficer().getId() : null,
                c.getAssignedOfficer() != null && c.getAssignedOfficer().getUser() != null
                        ? c.getAssignedOfficer().getUser().getFullName() : null,
                c.getAssignedOfficer() != null ? c.getAssignedOfficer().getDesignation() : null,
                c.getResolvedAt(),
                c.getCreatedAt(),
                c.getUpdatedAt(),
                history
        );
    }
}
