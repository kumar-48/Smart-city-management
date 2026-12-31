package com.smartcity.app.controller;

import com.smartcity.app.dto.AnalyticsDtos.*;
import com.smartcity.app.service.AnalyticsService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/analytics")
@PreAuthorize("hasAnyRole('ADMIN', 'DEPARTMENT_OFFICER')")
@Tag(name = "Analytics", description = "Real-time city statistics and performance analytics")
public class AnalyticsController {

    private final AnalyticsService analyticsService;

    public AnalyticsController(AnalyticsService analyticsService) {
        this.analyticsService = analyticsService;
    }

    @GetMapping("/dashboard")
    @Operation(summary = "Get full executive dashboard summary statistics")
    public ResponseEntity<DashboardSummary> getDashboard() {
        return ResponseEntity.ok(analyticsService.getDashboardSummary());
    }

    @GetMapping("/complaints")
    @Operation(summary = "Get detailed complaint analytics by category, status, priority, and month")
    public ResponseEntity<ComplaintAnalytics> getComplaintAnalytics() {
        return ResponseEntity.ok(analyticsService.getComplaintAnalytics());
    }

    @GetMapping("/departments")
    @Operation(summary = "Get department performance metrics and resolution rates")
    public ResponseEntity<List<DepartmentPerformance>> getDepartmentPerformance() {
        return ResponseEntity.ok(analyticsService.getDepartmentPerformance());
    }
}
