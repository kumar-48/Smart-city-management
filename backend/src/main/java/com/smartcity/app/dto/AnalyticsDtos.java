package com.smartcity.app.dto;

import java.time.LocalDateTime;
import java.util.List;

public final class AnalyticsDtos {
    private AnalyticsDtos() {}

    public record NameValueMetric(String name, long value) {}

    public record MonthlyTrendItem(
            String month,
            long submitted,
            long resolved
    ) {}

    public record DepartmentPerformance(
            Long id,
            String name,
            String code,
            long officerCount,
            long totalComplaints,
            long pendingComplaints,
            long inProgressComplaints,
            long resolvedComplaints,
            double resolutionRate
    ) {}

    public record ActivityItem(
            Long id,
            Long complaintId,
            String trackingId,
            String title,
            String status,
            String comment,
            String actorName,
            LocalDateTime timestamp
    ) {}

    public record DashboardSummary(
            long totalCitizens,
            long totalComplaints,
            long pendingComplaints,
            long inProgressComplaints,
            long resolvedComplaints,
            long rejectedComplaints,
            long activeOfficers,
            long totalDepartments,
            long pendingServiceRequests,
            long activeAnnouncements,
            double resolutionRate,
            double averageRating,
            List<NameValueMetric> complaintsByCategory,
            List<NameValueMetric> complaintsByStatus,
            List<MonthlyTrendItem> monthlyTrends,
            List<DepartmentPerformance> departmentPerformance,
            List<ComplaintDtos.ComplaintResponse> recentComplaints,
            List<ActivityItem> recentActivity
    ) {}

    public record ComplaintAnalytics(
            long total,
            double resolutionRate,
            List<NameValueMetric> byCategory,
            List<NameValueMetric> byStatus,
            List<NameValueMetric> byPriority,
            List<MonthlyTrendItem> monthlyTrends
    ) {}
}
