package com.smartcity.app.service.impl;

import com.smartcity.app.dto.AnalyticsDtos.*;
import com.smartcity.app.dto.ComplaintDtos.ComplaintResponse;
import com.smartcity.app.entity.*;
import com.smartcity.app.repository.*;
import com.smartcity.app.service.AnalyticsService;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.YearMonth;
import java.time.format.TextStyle;
import java.util.*;

@Service
public class AnalyticsServiceImpl implements AnalyticsService {

    private final UserRepository userRepository;
    private final ComplaintRepository complaintRepository;
    private final ComplaintHistoryRepository historyRepository;
    private final OfficerRepository officerRepository;
    private final DepartmentRepository departmentRepository;
    private final ServiceRequestRepository serviceRequestRepository;
    private final AnnouncementRepository announcementRepository;
    private final FeedbackRepository feedbackRepository;
    private final ComplaintServiceImpl complaintService;

    public AnalyticsServiceImpl(
            UserRepository userRepository,
            ComplaintRepository complaintRepository,
            ComplaintHistoryRepository historyRepository,
            OfficerRepository officerRepository,
            DepartmentRepository departmentRepository,
            ServiceRequestRepository serviceRequestRepository,
            AnnouncementRepository announcementRepository,
            FeedbackRepository feedbackRepository,
            ComplaintServiceImpl complaintService
    ) {
        this.userRepository = userRepository;
        this.complaintRepository = complaintRepository;
        this.historyRepository = historyRepository;
        this.officerRepository = officerRepository;
        this.departmentRepository = departmentRepository;
        this.serviceRequestRepository = serviceRequestRepository;
        this.announcementRepository = announcementRepository;
        this.feedbackRepository = feedbackRepository;
        this.complaintService = complaintService;
    }

    @Override
    @Transactional(readOnly = true)
    public DashboardSummary getDashboardSummary() {
        long totalCitizens = userRepository.countByRole(Role.CITIZEN);
        long totalComplaints = complaintRepository.count();
        long submitted = complaintRepository.countByStatus(ComplaintStatus.SUBMITTED);
        long assigned = complaintRepository.countByStatus(ComplaintStatus.ASSIGNED);
        long inProgress = complaintRepository.countByStatus(ComplaintStatus.IN_PROGRESS);
        long resolved = complaintRepository.countByStatus(ComplaintStatus.RESOLVED);
        long rejected = complaintRepository.countByStatus(ComplaintStatus.REJECTED);
        long pending = submitted + assigned;

        long activeOfficers = officerRepository.countByActiveTrue();
        long totalDepartments = departmentRepository.countByActiveTrue();
        long pendingServiceRequests = serviceRequestRepository.countByStatus(ServiceRequestStatus.PENDING);
        long activeAnnouncements = announcementRepository.countByActiveTrue();
        double resolutionRate = totalComplaints > 0 ? Math.round((resolved * 1000.0) / totalComplaints) / 10.0 : 0.0;
        Double avgRatingRaw = feedbackRepository.findAverageRating();
        double averageRating = avgRatingRaw != null ? Math.round(avgRatingRaw * 10.0) / 10.0 : 0.0;

        List<NameValueMetric> byCategory = complaintRepository.countGroupByCategory().stream()
                .map(row -> new NameValueMetric(formatEnumLabel(row[0].toString()), (Long) row[1]))
                .toList();

        List<NameValueMetric> byStatus = complaintRepository.countGroupByStatus().stream()
                .map(row -> new NameValueMetric(formatEnumLabel(row[0].toString()), (Long) row[1]))
                .toList();

        List<MonthlyTrendItem> monthlyTrends = buildMonthlyTrends(6);
        List<DepartmentPerformance> deptPerf = getDepartmentPerformance();

        List<ComplaintResponse> recentComplaints = complaintRepository.findRecentComplaints(PageRequest.of(0, 6)).stream()
                .map(complaintService::toSummaryResponse)
                .toList();

        List<ActivityItem> recentActivity = historyRepository.findRecentHistory(PageRequest.of(0, 8)).stream()
                .map(h -> new ActivityItem(
                        h.getId(),
                        h.getComplaint().getId(),
                        h.getComplaint().getTrackingId(),
                        h.getComplaint().getTitle(),
                        h.getNewStatus().name(),
                        h.getComment(),
                        h.getChangedBy() != null ? h.getChangedBy().getFullName() : "System",
                        h.getCreatedAt()
                ))
                .toList();

        return new DashboardSummary(
                totalCitizens,
                totalComplaints,
                pending,
                inProgress,
                resolved,
                rejected,
                activeOfficers,
                totalDepartments,
                pendingServiceRequests,
                activeAnnouncements,
                resolutionRate,
                averageRating,
                byCategory,
                byStatus,
                monthlyTrends,
                deptPerf,
                recentComplaints,
                recentActivity
        );
    }

    @Override
    @Transactional(readOnly = true)
    public ComplaintAnalytics getComplaintAnalytics() {
        long total = complaintRepository.count();
        long resolved = complaintRepository.countByStatus(ComplaintStatus.RESOLVED);
        double rate = total > 0 ? Math.round((resolved * 1000.0) / total) / 10.0 : 0.0;

        List<NameValueMetric> byCategory = complaintRepository.countGroupByCategory().stream()
                .map(row -> new NameValueMetric(formatEnumLabel(row[0].toString()), (Long) row[1]))
                .toList();

        List<NameValueMetric> byStatus = complaintRepository.countGroupByStatus().stream()
                .map(row -> new NameValueMetric(formatEnumLabel(row[0].toString()), (Long) row[1]))
                .toList();

        List<NameValueMetric> byPriority = complaintRepository.countGroupByPriority().stream()
                .map(row -> new NameValueMetric(formatEnumLabel(row[0].toString()), (Long) row[1]))
                .toList();

        List<MonthlyTrendItem> monthlyTrends = buildMonthlyTrends(6);

        return new ComplaintAnalytics(total, rate, byCategory, byStatus, byPriority, monthlyTrends);
    }

    @Override
    @Transactional(readOnly = true)
    public List<DepartmentPerformance> getDepartmentPerformance() {
        return departmentRepository.findAllByOrderByNameAsc().stream()
                .map(dept -> {
                    long officers = officerRepository.countByDepartmentId(dept.getId());
                    long total = complaintRepository.countByDepartmentId(dept.getId());
                    long pending = complaintRepository.countByDepartmentIdAndStatus(dept.getId(), ComplaintStatus.SUBMITTED)
                            + complaintRepository.countByDepartmentIdAndStatus(dept.getId(), ComplaintStatus.ASSIGNED);
                    long inProgress = complaintRepository.countByDepartmentIdAndStatus(dept.getId(), ComplaintStatus.IN_PROGRESS);
                    long resolved = complaintRepository.countByDepartmentIdAndStatus(dept.getId(), ComplaintStatus.RESOLVED);
                    double rate = total > 0 ? Math.round((resolved * 1000.0) / total) / 10.0 : 0.0;

                    return new DepartmentPerformance(
                            dept.getId(),
                            dept.getName(),
                            dept.getCode(),
                            officers,
                            total,
                            pending,
                            inProgress,
                            resolved,
                            rate
                    );
                })
                .toList();
    }

    private List<MonthlyTrendItem> buildMonthlyTrends(int months) {
        YearMonth current = YearMonth.now();
        YearMonth start = current.minusMonths(months - 1L);
        LocalDateTime since = start.atDay(1).atStartOfDay();

        List<Complaint> recent = complaintRepository.findAllCreatedSince(since);

        Map<YearMonth, long[]> buckets = new LinkedHashMap<>();
        for (int i = 0; i < months; i++) {
            buckets.put(start.plusMonths(i), new long[]{0L, 0L});
        }

        for (Complaint c : recent) {
            YearMonth createdYm = YearMonth.from(c.getCreatedAt());
            if (buckets.containsKey(createdYm)) {
                buckets.get(createdYm)[0]++;
                if (c.getStatus() == ComplaintStatus.RESOLVED) {
                    buckets.get(createdYm)[1]++;
                }
            }
        }

        List<MonthlyTrendItem> items = new ArrayList<>();
        for (Map.Entry<YearMonth, long[]> entry : buckets.entrySet()) {
            YearMonth ym = entry.getKey();
            String label = ym.getMonth().getDisplayName(TextStyle.SHORT, Locale.ENGLISH) + " " + String.valueOf(ym.getYear()).substring(2);
            items.add(new MonthlyTrendItem(label, entry.getValue()[0], entry.getValue()[1]));
        }
        return items;
    }

    private String formatEnumLabel(String raw) {
        String[] parts = raw.toLowerCase(Locale.ENGLISH).split("_");
        StringBuilder sb = new StringBuilder();
        for (String part : parts) {
            if (!part.isEmpty()) {
                if (!sb.isEmpty()) sb.append(' ');
                sb.append(Character.toUpperCase(part.charAt(0))).append(part.substring(1));
            }
        }
        return sb.toString();
    }
}
