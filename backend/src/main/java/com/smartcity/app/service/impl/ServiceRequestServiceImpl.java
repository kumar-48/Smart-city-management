package com.smartcity.app.service.impl;

import com.smartcity.app.dto.PageResponse;
import com.smartcity.app.dto.ServiceRequestDtos.*;
import com.smartcity.app.entity.*;
import com.smartcity.app.exception.ResourceNotFoundException;
import com.smartcity.app.repository.*;
import com.smartcity.app.security.CustomUserDetails;
import com.smartcity.app.service.ServiceRequestService;
import com.smartcity.app.util.TrackingIdGenerator;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

@Service
public class ServiceRequestServiceImpl implements ServiceRequestService {

    private static final Map<ServiceType, String> SERVICE_DEPT_CODES = Map.of(
            ServiceType.WATER_CONNECTION, "WTR",
            ServiceType.ELECTRICITY_CONNECTION, "ELC",
            ServiceType.WASTE_COLLECTION, "WST",
            ServiceType.ROAD_MAINTENANCE, "RDS",
            ServiceType.STREETLIGHT_REPAIR, "ELC"
    );

    private final ServiceRequestRepository serviceRequestRepository;
    private final UserRepository userRepository;
    private final DepartmentRepository departmentRepository;
    private final OfficerRepository officerRepository;

    public ServiceRequestServiceImpl(
            ServiceRequestRepository serviceRequestRepository,
            UserRepository userRepository,
            DepartmentRepository departmentRepository,
            OfficerRepository officerRepository
    ) {
        this.serviceRequestRepository = serviceRequestRepository;
        this.userRepository = userRepository;
        this.departmentRepository = departmentRepository;
        this.officerRepository = officerRepository;
    }

    @Override
    @Transactional
    public ServiceRequestResponse create(CreateServiceRequest request, CustomUserDetails currentUser) {
        User citizen = userRepository.findById(currentUser.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        String requestNumber;
        do {
            requestNumber = TrackingIdGenerator.generateServiceRequestNumber();
        } while (serviceRequestRepository.existsByRequestNumber(requestNumber));

        ServiceRequest sr = new ServiceRequest();
        sr.setRequestNumber(requestNumber);
        sr.setServiceType(request.serviceType());
        sr.setTitle(request.title().trim());
        sr.setDescription(request.description().trim());
        sr.setAddress(request.address().trim());
        sr.setStatus(ServiceRequestStatus.PENDING);
        sr.setCitizen(citizen);

        String deptCode = SERVICE_DEPT_CODES.get(request.serviceType());
        if (deptCode != null) {
            departmentRepository.findByCodeIgnoreCase(deptCode).ifPresent(sr::setDepartment);
        }

        return toResponse(serviceRequestRepository.save(sr));
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<ServiceRequestResponse> getAll(
            ServiceRequestStatus status,
            ServiceType serviceType,
            String search,
            int page,
            int size,
            CustomUserDetails currentUser
    ) {
        Pageable pageable = PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 100), Sort.by(Sort.Direction.DESC, "createdAt"));

        Long citizenId = null;
        Long departmentId = null;
        if (currentUser.getRole() == Role.CITIZEN) {
            citizenId = currentUser.getId();
        } else if (currentUser.getRole() == Role.DEPARTMENT_OFFICER) {
            Officer officer = officerRepository.findByUserId(currentUser.getId()).orElse(null);
            if (officer == null) {
                return new PageResponse<>(List.of(), page, size, 0, 0, true, true);
            }
            departmentId = officer.getDepartment().getId();
        }

        Page<ServiceRequest> result = serviceRequestRepository.searchServiceRequests(
                status, serviceType, citizenId, departmentId,
                search == null ? null : search.trim(), pageable
        );
        return PageResponse.from(result.map(this::toResponse));
    }

    @Override
    @Transactional
    public ServiceRequestResponse updateStatus(Long id, UpdateServiceRequestStatus request, CustomUserDetails currentUser) {
        if (currentUser.getRole() == Role.CITIZEN) {
            throw new AccessDeniedException("Citizens cannot update service request status");
        }

        ServiceRequest sr = serviceRequestRepository.findByIdWithDetails(id)
                .orElseThrow(() -> new ResourceNotFoundException("Service request not found with id: " + id));

        if (currentUser.getRole() == Role.ADMIN) {
            if (request.departmentId() != null) {
                Department dept = departmentRepository.findById(request.departmentId())
                        .orElseThrow(() -> new ResourceNotFoundException("Department not found"));
                sr.setDepartment(dept);
            }
            if (request.officerId() != null) {
                Officer officer = officerRepository.findByIdWithDetails(request.officerId())
                        .orElseThrow(() -> new ResourceNotFoundException("Officer not found"));
                sr.setAssignedOfficer(officer);
                sr.setDepartment(officer.getDepartment());
            }
        }

        sr.setStatus(request.status());
        if (request.adminNotes() != null && !request.adminNotes().isBlank()) {
            sr.setAdminNotes(request.adminNotes().trim());
        }

        return toResponse(serviceRequestRepository.save(sr));
    }

    private ServiceRequestResponse toResponse(ServiceRequest s) {
        return new ServiceRequestResponse(
                s.getId(),
                s.getRequestNumber(),
                s.getServiceType(),
                s.getTitle(),
                s.getDescription(),
                s.getAddress(),
                s.getStatus(),
                s.getAdminNotes(),
                s.getCitizen().getId(),
                s.getCitizen().getFullName(),
                s.getCitizen().getEmail(),
                s.getDepartment() != null ? s.getDepartment().getId() : null,
                s.getDepartment() != null ? s.getDepartment().getName() : null,
                s.getAssignedOfficer() != null ? s.getAssignedOfficer().getId() : null,
                s.getAssignedOfficer() != null && s.getAssignedOfficer().getUser() != null
                        ? s.getAssignedOfficer().getUser().getFullName() : null,
                s.getCreatedAt(),
                s.getUpdatedAt()
        );
    }
}
