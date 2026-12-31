package com.smartcity.app.controller;

import com.smartcity.app.dto.OfficerDtos.*;
import com.smartcity.app.dto.PageResponse;
import com.smartcity.app.service.OfficerService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/officers")
@Tag(name = "Officers", description = "Department officer account management")
public class OfficerController {

    private final OfficerService officerService;

    public OfficerController(OfficerService officerService) {
        this.officerService = officerService;
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Create a new department officer account (Admin only)")
    public ResponseEntity<OfficerResponse> create(@Valid @RequestBody CreateOfficerRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(officerService.create(request));
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'DEPARTMENT_OFFICER')")
    @Operation(summary = "List department officers with search and department filter")
    public ResponseEntity<PageResponse<OfficerResponse>> getAll(
            @RequestParam(required = false) Long departmentId,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return ResponseEntity.ok(officerService.getAll(departmentId, search, page, size));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'DEPARTMENT_OFFICER')")
    @Operation(summary = "Get officer details by ID")
    public ResponseEntity<OfficerResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(officerService.getById(id));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Update officer details and department assignment (Admin only)")
    public ResponseEntity<OfficerResponse> update(
            @PathVariable Long id,
            @Valid @RequestBody UpdateOfficerRequest request
    ) {
        return ResponseEntity.ok(officerService.update(id, request));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Deactivate officer account (Admin only)")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        officerService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
