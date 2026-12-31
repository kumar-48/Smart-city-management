package com.smartcity.app.service.impl;

import com.smartcity.app.dto.DepartmentDtos.DepartmentRequest;
import com.smartcity.app.dto.DepartmentDtos.DepartmentResponse;
import com.smartcity.app.entity.ComplaintStatus;
import com.smartcity.app.entity.Department;
import com.smartcity.app.exception.BadRequestException;
import com.smartcity.app.exception.DuplicateResourceException;
import com.smartcity.app.exception.ResourceNotFoundException;
import com.smartcity.app.repository.ComplaintRepository;
import com.smartcity.app.repository.DepartmentRepository;
import com.smartcity.app.repository.OfficerRepository;
import com.smartcity.app.service.DepartmentService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class DepartmentServiceImpl implements DepartmentService {

    private final DepartmentRepository departmentRepository;
    private final OfficerRepository officerRepository;
    private final ComplaintRepository complaintRepository;

    public DepartmentServiceImpl(
            DepartmentRepository departmentRepository,
            OfficerRepository officerRepository,
            ComplaintRepository complaintRepository
    ) {
        this.departmentRepository = departmentRepository;
        this.officerRepository = officerRepository;
        this.complaintRepository = complaintRepository;
    }

    @Override
    @Transactional
    public DepartmentResponse create(DepartmentRequest request) {
        String name = request.name().trim();
        String code = request.code().trim().toUpperCase();

        if (departmentRepository.existsByNameIgnoreCase(name)) {
            throw new DuplicateResourceException("Department with name '" + name + "' already exists");
        }
        if (departmentRepository.existsByCodeIgnoreCase(code)) {
            throw new DuplicateResourceException("Department with code '" + code + "' already exists");
        }

        Department dept = new Department();
        dept.setName(name);
        dept.setCode(code);
        dept.setDescription(trimOrNull(request.description()));
        dept.setContactEmail(trimOrNull(request.contactEmail()));
        dept.setContactPhone(trimOrNull(request.contactPhone()));
        dept.setActive(request.active() == null || request.active());

        return toResponse(departmentRepository.save(dept));
    }

    @Override
    @Transactional(readOnly = true)
    public List<DepartmentResponse> getAll() {
        return departmentRepository.findAllByOrderByNameAsc().stream()
                .map(this::toResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public DepartmentResponse getById(Long id) {
        Department dept = departmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Department not found with id: " + id));
        return toResponse(dept);
    }

    @Override
    @Transactional
    public DepartmentResponse update(Long id, DepartmentRequest request) {
        Department dept = departmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Department not found with id: " + id));

        String name = request.name().trim();
        String code = request.code().trim().toUpperCase();

        if (!dept.getName().equalsIgnoreCase(name) && departmentRepository.existsByNameIgnoreCase(name)) {
            throw new DuplicateResourceException("Department with name '" + name + "' already exists");
        }
        if (!dept.getCode().equalsIgnoreCase(code) && departmentRepository.existsByCodeIgnoreCase(code)) {
            throw new DuplicateResourceException("Department with code '" + code + "' already exists");
        }

        dept.setName(name);
        dept.setCode(code);
        dept.setDescription(trimOrNull(request.description()));
        dept.setContactEmail(trimOrNull(request.contactEmail()));
        dept.setContactPhone(trimOrNull(request.contactPhone()));
        if (request.active() != null) {
            dept.setActive(request.active());
        }

        return toResponse(departmentRepository.save(dept));
    }

    @Override
    @Transactional
    public void delete(Long id) {
        Department dept = departmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Department not found with id: " + id));

        long officerCount = officerRepository.countByDepartmentId(id);
        if (officerCount > 0) {
            throw new BadRequestException("Cannot delete department while " + officerCount + " officer(s) are assigned to it. Reassign officers first.");
        }

        long complaintCount = complaintRepository.countByDepartmentId(id);
        if (complaintCount > 0) {
            throw new BadRequestException("Cannot delete department with " + complaintCount + " linked complaint(s). Deactivate the department instead.");
        }

        departmentRepository.delete(dept);
    }

    private DepartmentResponse toResponse(Department dept) {
        long officerCount = officerRepository.countByDepartmentId(dept.getId());
        long total = complaintRepository.countByDepartmentId(dept.getId());
        long pending = complaintRepository.countByDepartmentIdAndStatus(dept.getId(), ComplaintStatus.SUBMITTED)
                + complaintRepository.countByDepartmentIdAndStatus(dept.getId(), ComplaintStatus.ASSIGNED);
        long resolved = complaintRepository.countByDepartmentIdAndStatus(dept.getId(), ComplaintStatus.RESOLVED);
        double rate = total > 0 ? Math.round((resolved * 1000.0) / total) / 10.0 : 0.0;

        return new DepartmentResponse(
                dept.getId(),
                dept.getName(),
                dept.getCode(),
                dept.getDescription(),
                dept.getContactEmail(),
                dept.getContactPhone(),
                dept.isActive(),
                officerCount,
                total,
                pending,
                resolved,
                rate,
                dept.getCreatedAt(),
                dept.getUpdatedAt()
        );
    }

    private String trimOrNull(String value) {
        return (value == null || value.trim().isEmpty()) ? null : value.trim();
    }
}
