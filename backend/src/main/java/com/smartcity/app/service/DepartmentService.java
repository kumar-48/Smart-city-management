package com.smartcity.app.service;

import com.smartcity.app.dto.DepartmentDtos.DepartmentRequest;
import com.smartcity.app.dto.DepartmentDtos.DepartmentResponse;
import java.util.List;

public interface DepartmentService {
    DepartmentResponse create(DepartmentRequest request);
    List<DepartmentResponse> getAll();
    DepartmentResponse getById(Long id);
    DepartmentResponse update(Long id, DepartmentRequest request);
    void delete(Long id);
}
