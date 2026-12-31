package com.smartcity.app.service;

import com.smartcity.app.dto.AnalyticsDtos.*;
import java.util.List;

public interface AnalyticsService {
    DashboardSummary getDashboardSummary();
    ComplaintAnalytics getComplaintAnalytics();
    List<DepartmentPerformance> getDepartmentPerformance();
}
