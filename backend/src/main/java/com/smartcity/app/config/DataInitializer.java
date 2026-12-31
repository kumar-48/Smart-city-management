package com.smartcity.app.config;

import com.smartcity.app.entity.*;
import com.smartcity.app.repository.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Component
@ConditionalOnProperty(name = "app.seed.enabled", havingValue = "true", matchIfMissing = true)
public class DataInitializer implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    private final UserRepository userRepository;
    private final DepartmentRepository departmentRepository;
    private final OfficerRepository officerRepository;
    private final ComplaintRepository complaintRepository;
    private final ComplaintHistoryRepository historyRepository;
    private final ServiceRequestRepository serviceRequestRepository;
    private final AnnouncementRepository announcementRepository;
    private final FeedbackRepository feedbackRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(
            UserRepository userRepository,
            DepartmentRepository departmentRepository,
            OfficerRepository officerRepository,
            ComplaintRepository complaintRepository,
            ComplaintHistoryRepository historyRepository,
            ServiceRequestRepository serviceRequestRepository,
            AnnouncementRepository announcementRepository,
            FeedbackRepository feedbackRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.userRepository = userRepository;
        this.departmentRepository = departmentRepository;
        this.officerRepository = officerRepository;
        this.complaintRepository = complaintRepository;
        this.historyRepository = historyRepository;
        this.serviceRequestRepository = serviceRequestRepository;
        this.announcementRepository = announcementRepository;
        this.feedbackRepository = feedbackRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (userRepository.count() > 0) {
            log.info("Database already initialized. Skipping seed data.");
            return;
        }

        log.info("Seeding Smart City initial data...");

        // 1. Departments
        Department water = createDept("Water Supply & Sanitation", "WTR",
                "Manages municipal drinking water pipelines, pressure monitoring, and supply quality.",
                "water@smartcity.gov", "+1-555-0101");
        Department power = createDept("Power & Electricity", "ELC",
                "Handles street power grids, outages, transformer maintenance, and smart street lighting.",
                "power@smartcity.gov", "+1-555-0102");
        Department roads = createDept("Roads & Infrastructure", "RDS",
                "Oversees road resurfacing, pothole repairs, bridges, and sidewalk safety.",
                "roads@smartcity.gov", "+1-555-0103");
        Department waste = createDept("Waste Management", "WST",
                "Coordinates daily garbage collection, recycling drives, and civic cleanliness.",
                "waste@smartcity.gov", "+1-555-0104");
        Department drainage = createDept("Stormwater & Drainage", "DRN",
                "Maintains underground storm drains, flood prevention, and sewage clearance.",
                "drainage@smartcity.gov", "+1-555-0105");
        Department safety = createDept("Public Safety & Security", "SAF",
                "Ensures neighborhood safety systems, emergency dispatch, and rapid civic response.",
                "safety@smartcity.gov", "+1-555-0106");

        // 2. Users (Admin, Officers, Citizens)
        User admin = createUser("Elena Vance", "admin@smartcity.gov", "Admin@123", "+1-555-0199", "City Hall, Central Plaza", Role.ADMIN);

        User officerUser1 = createUser("Marcus Chen", "officer.water@smartcity.gov", "Officer@123", "+1-555-0201", "Water Depot North", Role.DEPARTMENT_OFFICER);
        User officerUser2 = createUser("Priya Nair", "officer.roads@smartcity.gov", "Officer@123", "+1-555-0202", "Civic Works Annex", Role.DEPARTMENT_OFFICER);
        User officerUser3 = createUser("David Kim", "officer.power@smartcity.gov", "Officer@123", "+1-555-0203", "Grid Operations Center", Role.DEPARTMENT_OFFICER);
        User officerUser4 = createUser("Sophia Morales", "officer.waste@smartcity.gov", "Officer@123", "+1-555-0204", "Green Operations Hub", Role.DEPARTMENT_OFFICER);

        Officer offWater = createOfficer(officerUser1, water, "EMP-WTR-101", "Senior Water Engineer");
        Officer offRoads = createOfficer(officerUser2, roads, "EMP-RDS-102", "Field Infrastructure Officer");
        Officer offPower = createOfficer(officerUser3, power, "EMP-ELC-103", "Electrical Grid Supervisor");
        Officer offWaste = createOfficer(officerUser4, waste, "EMP-WST-104", "Sanitation Coordinator");

        User citizen1 = createUser("Arjun Mehta", "citizen@smartcity.gov", "Citizen@123", "+1-555-0301", "42 Oakridge Avenue, Sector 4", Role.CITIZEN);
        User citizen2 = createUser("Clara Bennett", "clara.bennett@example.com", "Citizen@123", "+1-555-0302", "118 Harbor View Rd, Ward 2", Role.CITIZEN);
        User citizen3 = createUser("Liam Patel", "liam.patel@example.com", "Citizen@123", "+1-555-0303", "9 Sunset Boulevard, Sector 7", Role.CITIZEN);

        // 3. Complaints across past 5 months for realistic analytics charts
        LocalDateTime now = LocalDateTime.now();

        Complaint c1 = createComplaint("CMP-2026-WTR101", "Burst water main near Oakridge School",
                "Continuous clean water leakage flooding the sidewalk near the school crossing since morning.",
                ComplaintCategory.WATER_SUPPLY, Priority.CRITICAL, ComplaintStatus.IN_PROGRESS,
                "Oakridge Ave & 4th Cross, Sector 4", citizen1, water, offWater, now.minusDays(2), null,
                "Emergency crew dispatched. Isolation valve shut down and pipe replacement in progress.", admin);

        Complaint c2 = createComplaint("CMP-2026-RDS102", "Deep pothole on Harbor View Expressway",
                "Large pothole in the right lane causing sudden braking and traffic bottlenecks during peak hours.",
                ComplaintCategory.ROAD_DAMAGE, Priority.HIGH, ComplaintStatus.ASSIGNED,
                "Harbor View Expressway, Mile 3.2", citizen2, roads, offRoads, now.minusDays(4), null,
                "Assigned to Field Infrastructure Officer for asphalt patching.", admin);

        Complaint c3 = createComplaint("CMP-2026-ELC103", "Non-functional streetlights along Park Lane",
                "Six consecutive LED poles are completely dark after 7 PM creating safety issues for pedestrians.",
                ComplaintCategory.STREET_LIGHTS, Priority.HIGH, ComplaintStatus.RESOLVED,
                "Park Lane Walkway, Ward 5", citizen3, power, offPower, now.minusDays(18), now.minusDays(15),
                "Replaced faulty dusk-to-dawn relay sensor and restored all six luminaires.", offPower.getUser());

        Complaint c4 = createComplaint("CMP-2026-WST104", "Missed garbage pickup in Sector 7",
                "Waste collection truck skipped Block B residential lane for three consecutive mornings.",
                ComplaintCategory.GARBAGE_COLLECTION, Priority.MEDIUM, ComplaintStatus.RESOLVED,
                "Block B, Sunset Boulevard, Sector 7", citizen3, waste, offWaste, now.minusDays(12), now.minusDays(10),
                "Cleared accumulated waste and updated route checkpoint scan for Block B.", offWaste.getUser());

        Complaint c5 = createComplaint("CMP-2026-DRN105", "Clogged storm drain causing waterlogging",
                "Rainwater pools across the intersection whenever it rains moderately, blocking two-wheelers.",
                ComplaintCategory.DRAINAGE, Priority.HIGH, ComplaintStatus.SUBMITTED,
                "Market Square East Junction", citizen1, drainage, null, now.minusDays(1), null,
                null, citizen1);

        createComplaint("CMP-2026-ELC106", "Frequent voltage fluctuation in Ward 2",
                "Appliances tripping during evening peak load between 6 PM and 9 PM.",
                ComplaintCategory.ELECTRICITY, Priority.MEDIUM, ComplaintStatus.RESOLVED,
                "118 Harbor View Rd, Ward 2", citizen2, power, offPower, now.minusMonths(1).minusDays(6), now.minusMonths(1).minusDays(3),
                "Balanced transformer phase distribution and replaced worn fuse bank.", offPower.getUser());

        createComplaint("CMP-2026-WTR107", "Low water pressure during morning supply",
                "Upper floor tanks are not filling due to drop in municipal pipeline pressure.",
                ComplaintCategory.WATER_SUPPLY, Priority.MEDIUM, ComplaintStatus.RESOLVED,
                "Maple Heights Apartments, Sector 3", citizen1, water, offWater, now.minusMonths(2).minusDays(8), now.minusMonths(2).minusDays(4),
                "Booster pump calibration completed and pressure restored to nominal 3.2 bar.", offWater.getUser());

        createComplaint("CMP-2026-RDS108", "Broken pedestrian curb ramp at Metro Gate",
                "Damaged ramp creates accessibility barrier for wheelchair users and strollers.",
                ComplaintCategory.ROAD_DAMAGE, Priority.HIGH, ComplaintStatus.RESOLVED,
                "Central Metro Station, Gate 2", citizen2, roads, offRoads, now.minusMonths(3).minusDays(10), now.minusMonths(3).minusDays(4),
                "Concrete ramp reconstructed with tactile paving strips.", offRoads.getUser());

        createComplaint("CMP-2026-SAF109", "Flickering emergency beacon at Riverfront",
                "SOS emergency pole beacon near jogging track shows intermittent connectivity error.",
                ComplaintCategory.PUBLIC_SAFETY, Priority.MEDIUM, ComplaintStatus.SUBMITTED,
                "Riverfront Promenade North", citizen3, safety, null, now.minusHours(10), null,
                null, citizen3);

        // 4. Service Requests
        createServiceRequest("SRV-2026-WTR201", ServiceType.WATER_CONNECTION,
                "New residential water meter connection",
                "Requesting a 20mm domestic water supply connection and smart AMI meter installation.",
                "42 Oakridge Avenue, Sector 4", ServiceRequestStatus.APPROVED, citizen1, water, offWater);
        createServiceRequest("SRV-2026-ELC202", ServiceType.STREETLIGHT_REPAIR,
                "Smart dimming sensor upgrade on Elm Street",
                "Community request to repair intermittent streetlamp near community library.",
                "Elm Street Library Block, Ward 2", ServiceRequestStatus.PENDING, citizen2, power, null);
        createServiceRequest("SRV-2026-WST203", ServiceType.WASTE_COLLECTION,
                "Special bulk e-waste pickup",
                "Neighborhood electronics recycling pickup for 12 households.",
                "Sunset Boulevard Block C, Sector 7", ServiceRequestStatus.IN_PROGRESS, citizen3, waste, offWaste);

        // 5. Announcements
        createAnnouncement("Planned Water Pipeline Upgrade — Sector 4 & 5",
                "Scheduled valve replacement on Saturday between 10:00 PM and 4:00 AM. Residents are advised to store sufficient water in advance. Emergency tanker support remains available via hotline 1800-555-CITY.",
                "Infrastructure", Priority.HIGH, admin, now.plusDays(14));
        createAnnouncement("Smart LED Streetlight Phase 3 Rollout Complete",
                "Over 1,400 energy-efficient LED smart lights with automated fault telemetry have been commissioned across Wards 1 through 6, reducing night energy consumption by 38%.",
                "Sustainability", Priority.MEDIUM, admin, now.plusDays(30));
        createAnnouncement("Zero-Waste Weekend Composting Drive",
                "Drop off dry recyclables and e-waste at Central Civic Plaza this Sunday from 8:00 AM to 2:00 PM and receive free organic compost kits.",
                "Community", Priority.LOW, admin, now.plusDays(7));

        // 6. Feedback
        createFeedback(citizen3, c3, 5, "Very impressed! The streetlights were fixed within 72 hours and updates were transparent.");
        createFeedback(citizen3, c4, 4, "Garbage pickup resumed quickly. Would love real-time truck ETA alerts next.");
        createFeedback(citizen1, null, 5, "The new online portal makes reporting civic issues straightforward and easy to track.");

        log.info("Smart City seed data created successfully.");
    }

    private Department createDept(String name, String code, String desc, String email, String phone) {
        Department d = new Department();
        d.setName(name);
        d.setCode(code);
        d.setDescription(desc);
        d.setContactEmail(email);
        d.setContactPhone(phone);
        d.setActive(true);
        return departmentRepository.save(d);
    }

    private User createUser(String name, String email, String rawPassword, String phone, String address, Role role) {
        User u = new User();
        u.setFullName(name);
        u.setEmail(email);
        u.setPasswordHash(passwordEncoder.encode(rawPassword));
        u.setPhone(phone);
        u.setAddress(address);
        u.setRole(role);
        u.setActive(true);
        return userRepository.save(u);
    }

    private Officer createOfficer(User user, Department dept, String empCode, String designation) {
        Officer o = new Officer();
        o.setUser(user);
        o.setDepartment(dept);
        o.setEmployeeCode(empCode);
        o.setDesignation(designation);
        o.setActive(true);
        return officerRepository.save(o);
    }

    private Complaint createComplaint(
            String trackingId, String title, String description, ComplaintCategory category,
            Priority priority, ComplaintStatus status, String location,
            User citizen, Department dept, Officer officer,
            LocalDateTime createdAt, LocalDateTime resolvedAt,
            String resolutionComment, User actor
    ) {
        Complaint c = new Complaint();
        c.setTrackingId(trackingId);
        c.setTitle(title);
        c.setDescription(description);
        c.setCategory(category);
        c.setPriority(priority);
        c.setStatus(status);
        c.setLocation(location);
        c.setCitizen(citizen);
        c.setDepartment(dept);
        c.setAssignedOfficer(officer);
        c.setResolutionComment(resolutionComment);
        c.setCreatedAt(createdAt);
        c.setResolvedAt(resolvedAt);
        Complaint saved = complaintRepository.save(c);

        ComplaintHistory submitted = new ComplaintHistory();
        submitted.setComplaint(saved);
        submitted.setPreviousStatus(null);
        submitted.setNewStatus(ComplaintStatus.SUBMITTED);
        submitted.setComment("Complaint submitted by citizen");
        submitted.setChangedBy(citizen);
        submitted.setCreatedAt(createdAt);
        historyRepository.save(submitted);

        if (status != ComplaintStatus.SUBMITTED) {
            ComplaintHistory update = new ComplaintHistory();
            update.setComplaint(saved);
            update.setPreviousStatus(ComplaintStatus.SUBMITTED);
            update.setNewStatus(status);
            update.setComment(resolutionComment != null ? resolutionComment : "Updated to " + status);
            update.setChangedBy(actor);
            update.setCreatedAt(resolvedAt != null ? resolvedAt : createdAt.plusHours(6));
            historyRepository.save(update);
        }
        return saved;
    }

    private void createServiceRequest(
            String number, ServiceType type, String title, String desc, String address,
            ServiceRequestStatus status, User citizen, Department dept, Officer officer
    ) {
        ServiceRequest sr = new ServiceRequest();
        sr.setRequestNumber(number);
        sr.setServiceType(type);
        sr.setTitle(title);
        sr.setDescription(desc);
        sr.setAddress(address);
        sr.setStatus(status);
        sr.setCitizen(citizen);
        sr.setDepartment(dept);
        sr.setAssignedOfficer(officer);
        serviceRequestRepository.save(sr);
    }

    private void createAnnouncement(String title, String content, String category, Priority priority, User admin, LocalDateTime expiresAt) {
        Announcement a = new Announcement();
        a.setTitle(title);
        a.setContent(content);
        a.setCategory(category);
        a.setPriority(priority);
        a.setActive(true);
        a.setPublishedBy(admin);
        a.setExpiresAt(expiresAt);
        announcementRepository.save(a);
    }

    private void createFeedback(User citizen, Complaint complaint, int rating, String comment) {
        Feedback f = new Feedback();
        f.setCitizen(citizen);
        f.setComplaint(complaint);
        f.setRating(rating);
        f.setComment(comment);
        feedbackRepository.save(f);
    }
}
