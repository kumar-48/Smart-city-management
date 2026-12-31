package com.smartcity.app.repository;

import com.smartcity.app.entity.Complaint;
import com.smartcity.app.entity.ComplaintCategory;
import com.smartcity.app.entity.ComplaintStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ComplaintRepository extends JpaRepository<Complaint, Long> {

    Optional<Complaint> findByTrackingId(String trackingId);

    boolean existsByTrackingId(String trackingId);

    long countByStatus(ComplaintStatus status);

    long countByCitizenId(Long citizenId);

    long countByCitizenIdAndStatus(Long citizenId, ComplaintStatus status);

    long countByDepartmentId(Long departmentId);

    long countByDepartmentIdAndStatus(Long departmentId, ComplaintStatus status);

    long countByAssignedOfficerId(Long officerId);

    long countByAssignedOfficerIdAndStatus(Long officerId, ComplaintStatus status);

    @Query(value = """
            SELECT c FROM Complaint c
            JOIN FETCH c.citizen cit
            LEFT JOIN FETCH c.department dept
            LEFT JOIN FETCH c.assignedOfficer off
            LEFT JOIN FETCH off.user offUser
            WHERE (:status IS NULL OR c.status = :status)
              AND (:category IS NULL OR c.category = :category)
              AND (:departmentId IS NULL OR dept.id = :departmentId)
              AND (:citizenId IS NULL OR cit.id = :citizenId)
              AND (:officerId IS NULL OR off.id = :officerId)
              AND (:search IS NULL OR :search = ''
                   OR LOWER(c.title) LIKE LOWER(CONCAT('%', :search, '%'))
                   OR LOWER(c.trackingId) LIKE LOWER(CONCAT('%', :search, '%'))
                   OR LOWER(c.location) LIKE LOWER(CONCAT('%', :search, '%'))
                   OR LOWER(cit.fullName) LIKE LOWER(CONCAT('%', :search, '%')))
            """,
            countQuery = """
            SELECT COUNT(c) FROM Complaint c
            JOIN c.citizen cit
            LEFT JOIN c.department dept
            LEFT JOIN c.assignedOfficer off
            WHERE (:status IS NULL OR c.status = :status)
              AND (:category IS NULL OR c.category = :category)
              AND (:departmentId IS NULL OR dept.id = :departmentId)
              AND (:citizenId IS NULL OR cit.id = :citizenId)
              AND (:officerId IS NULL OR off.id = :officerId)
              AND (:search IS NULL OR :search = ''
                   OR LOWER(c.title) LIKE LOWER(CONCAT('%', :search, '%'))
                   OR LOWER(c.trackingId) LIKE LOWER(CONCAT('%', :search, '%'))
                   OR LOWER(c.location) LIKE LOWER(CONCAT('%', :search, '%'))
                   OR LOWER(cit.fullName) LIKE LOWER(CONCAT('%', :search, '%')))
            """)
    Page<Complaint> searchComplaints(
            @Param("status") ComplaintStatus status,
            @Param("category") ComplaintCategory category,
            @Param("departmentId") Long departmentId,
            @Param("citizenId") Long citizenId,
            @Param("officerId") Long officerId,
            @Param("search") String search,
            Pageable pageable
    );

    @Query("""
            SELECT c FROM Complaint c
            JOIN FETCH c.citizen cit
            LEFT JOIN FETCH c.department dept
            LEFT JOIN FETCH c.assignedOfficer off
            LEFT JOIN FETCH off.user offUser
            WHERE c.id = :id
            """)
    Optional<Complaint> findByIdWithDetails(@Param("id") Long id);

    @Query("""
            SELECT c FROM Complaint c
            JOIN FETCH c.citizen cit
            LEFT JOIN FETCH c.department dept
            LEFT JOIN FETCH c.assignedOfficer off
            LEFT JOIN FETCH off.user offUser
            ORDER BY c.createdAt DESC
            """)
    List<Complaint> findRecentComplaints(Pageable pageable);

    @Query("""
            SELECT c FROM Complaint c
            JOIN FETCH c.citizen cit
            LEFT JOIN FETCH c.department dept
            LEFT JOIN FETCH c.assignedOfficer off
            LEFT JOIN FETCH off.user offUser
            WHERE cit.id = :citizenId
            ORDER BY c.createdAt DESC
            """)
    List<Complaint> findRecentByCitizenId(@Param("citizenId") Long citizenId, Pageable pageable);

    @Query("""
            SELECT c FROM Complaint c
            JOIN FETCH c.citizen cit
            LEFT JOIN FETCH c.department dept
            LEFT JOIN FETCH c.assignedOfficer off
            LEFT JOIN FETCH off.user offUser
            WHERE off.id = :officerId
            ORDER BY c.createdAt DESC
            """)
    List<Complaint> findRecentByOfficerId(@Param("officerId") Long officerId, Pageable pageable);

    @Query("SELECT c.category, COUNT(c) FROM Complaint c GROUP BY c.category")
    List<Object[]> countGroupByCategory();

    @Query("SELECT c.status, COUNT(c) FROM Complaint c GROUP BY c.status")
    List<Object[]> countGroupByStatus();

    @Query("SELECT c.priority, COUNT(c) FROM Complaint c GROUP BY c.priority")
    List<Object[]> countGroupByPriority();

    @Query("""
            SELECT c FROM Complaint c
            WHERE c.createdAt >= :since
            ORDER BY c.createdAt ASC
            """)
    List<Complaint> findAllCreatedSince(@Param("since") java.time.LocalDateTime since);
}
