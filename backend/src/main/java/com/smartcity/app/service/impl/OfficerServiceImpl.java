package com.smartcity.app.service.impl;

import com.smartcity.app.dto.OfficerDtos.*;
import com.smartcity.app.dto.PageResponse;
import com.smartcity.app.entity.ComplaintStatus;
import com.smartcity.app.entity.Department;
import com.smartcity.app.entity.Officer;
import com.smartcity.app.entity.Role;
import com.smartcity.app.entity.User;
import com.smartcity.app.exception.DuplicateResourceException;
import com.smartcity.app.exception.ResourceNotFoundException;
import com.smartcity.app.repository.ComplaintRepository;
import com.smartcity.app.repository.DepartmentRepository;
import com.smartcity.app.repository.OfficerRepository;
import com.smartcity.app.repository.UserRepository;
import com.smartcity.app.service.OfficerService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class OfficerServiceImpl implements OfficerService {

    private final OfficerRepository officerRepository;
    private final UserRepository userRepository;
    private final DepartmentRepository departmentRepository;
    private final ComplaintRepository complaintRepository;
    private final PasswordEncoder passwordEncoder;

    public OfficerServiceImpl(
            OfficerRepository officerRepository,
            UserRepository userRepository,
            DepartmentRepository departmentRepository,
            ComplaintRepository complaintRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.officerRepository = officerRepository;
        this.userRepository = userRepository;
        this.departmentRepository = departmentRepository;
        this.complaintRepository = complaintRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public OfficerResponse create(CreateOfficerRequest request) {
        String email = request.email().trim().toLowerCase();
        String empCode = request.employeeCode().trim().toUpperCase();

        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new DuplicateResourceException("A user with email '" + email + "' already exists");
        }
        if (officerRepository.existsByEmployeeCodeIgnoreCase(empCode)) {
            throw new DuplicateResourceException("Employee code '" + empCode + "' is already assigned");
        }

        Department department = departmentRepository.findById(request.departmentId())
                .orElseThrow(() -> new ResourceNotFoundException("Department not found with id: " + request.departmentId()));

        User user = new User();
        user.setFullName(request.fullName().trim());
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.setPhone(trimOrNull(request.phone()));
        user.setAddress(trimOrNull(request.address()));
        user.setRole(Role.DEPARTMENT_OFFICER);
        user.setActive(true);
        User savedUser = userRepository.save(user);

        Officer officer = new Officer();
        officer.setUser(savedUser);
        officer.setDepartment(department);
        officer.setEmployeeCode(empCode);
        officer.setDesignation(request.designation().trim());
        officer.setActive(true);

        return toResponse(officerRepository.save(officer));
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<OfficerResponse> getAll(Long departmentId, String search, int page, int size) {
        Pageable pageable = PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 100), Sort.by(Sort.Direction.DESC, "createdAt"));
        Page<Officer> officers = officerRepository.searchOfficers(departmentId, search == null ? null : search.trim(), pageable);
        return PageResponse.from(officers.map(this::toResponse));
    }

    @Override
    @Transactional(readOnly = true)
    public OfficerResponse getById(Long id) {
        Officer officer = officerRepository.findByIdWithDetails(id)
                .orElseThrow(() -> new ResourceNotFoundException("Officer not found with id: " + id));
        return toResponse(officer);
    }

    @Override
    @Transactional
    public OfficerResponse update(Long id, UpdateOfficerRequest request) {
        Officer officer = officerRepository.findByIdWithDetails(id)
                .orElseThrow(() -> new ResourceNotFoundException("Officer not found with id: " + id));

        Department department = departmentRepository.findById(request.departmentId())
                .orElseThrow(() -> new ResourceNotFoundException("Department not found with id: " + request.departmentId()));

        User user = officer.getUser();
        user.setFullName(request.fullName().trim());
        user.setPhone(trimOrNull(request.phone()));
        user.setAddress(trimOrNull(request.address()));
        if (request.active() != null) {
            user.setActive(request.active());
            officer.setActive(request.active());
        }
        userRepository.save(user);

        officer.setDepartment(department);
        officer.setDesignation(request.designation().trim());

        return toResponse(officerRepository.save(officer));
    }

    @Override
    @Transactional
    public void delete(Long id) {
        Officer officer = officerRepository.findByIdWithDetails(id)
                .orElseThrow(() -> new ResourceNotFoundException("Officer not found with id: " + id));
        // Soft-deactivate officer account to preserve complaint history
        officer.setActive(false);
        officer.getUser().setActive(false);
        userRepository.save(officer.getUser());
        officerRepository.save(officer);
    }

    private OfficerResponse toResponse(Officer officer) {
        User u = officer.getUser();
        Department d = officer.getDepartment();
        long assigned = complaintRepository.countByAssignedOfficerId(officer.getId());
        long resolved = complaintRepository.countByAssignedOfficerIdAndStatus(officer.getId(), ComplaintStatus.RESOLVED);

        return new OfficerResponse(
                officer.getId(),
                u.getId(),
                u.getFullName(),
                u.getEmail(),
                u.getPhone(),
                u.getAddress(),
                d.getId(),
                d.getName(),
                d.getCode(),
                officer.getEmployeeCode(),
                officer.getDesignation(),
                officer.isActive() && u.isActive(),
                assigned,
                resolved,
                officer.getCreatedAt(),
                officer.getUpdatedAt()
        );
    }

    private String trimOrNull(String value) {
        return (value == null || value.trim().isEmpty()) ? null : value.trim();
    }
}
