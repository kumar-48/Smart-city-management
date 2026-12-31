package com.smartcity.app.repository;

import com.smartcity.app.entity.ServiceRequest;
import com.smartcity.app.entity.ServiceRequestStatus;
import com.smartcity.app.entity.ServiceType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface ServiceRequestRepository extends JpaRepository<ServiceRequest, Long> {

    boolean existsByRequestNumber(String requestNumber);

    long countByStatus(ServiceRequestStatus status);

    long countByCitizenId(Long citizenId);

    @Query(value = """
            SELECT s FROM ServiceRequest s
            JOIN FETCH s.citizen cit
            LEFT JOIN FETCH s.department dept
            LEFT JOIN FETCH s.assignedOfficer off
            LEFT JOIN FETCH off.user offUser
            WHERE (:status IS NULL OR s.status = :status)
              AND (:serviceType IS NULL OR s.serviceType = :serviceType)
              AND (:citizenId IS NULL OR cit.id = :citizenId)
              AND (:departmentId IS NULL OR dept.id = :departmentId)
              AND (:search IS NULL OR :search = ''
                   OR LOWER(s.title) LIKE LOWER(CONCAT('%', :search, '%'))
                   OR LOWER(s.requestNumber) LIKE LOWER(CONCAT('%', :search, '%'))
                   OR LOWER(s.address) LIKE LOWER(CONCAT('%', :search, '%')))
            """,
            countQuery = """
            SELECT COUNT(s) FROM ServiceRequest s
            JOIN s.citizen cit
            LEFT JOIN s.department dept
            WHERE (:status IS NULL OR s.status = :status)
              AND (:serviceType IS NULL OR s.serviceType = :serviceType)
              AND (:citizenId IS NULL OR cit.id = :citizenId)
              AND (:departmentId IS NULL OR dept.id = :departmentId)
              AND (:search IS NULL OR :search = ''
                   OR LOWER(s.title) LIKE LOWER(CONCAT('%', :search, '%'))
                   OR LOWER(s.requestNumber) LIKE LOWER(CONCAT('%', :search, '%'))
                   OR LOWER(s.address) LIKE LOWER(CONCAT('%', :search, '%')))
            """)
    Page<ServiceRequest> searchServiceRequests(
            @Param("status") ServiceRequestStatus status,
            @Param("serviceType") ServiceType serviceType,
            @Param("citizenId") Long citizenId,
            @Param("departmentId") Long departmentId,
            @Param("search") String search,
            Pageable pageable
    );

    @Query("""
            SELECT s FROM ServiceRequest s
            JOIN FETCH s.citizen cit
            LEFT JOIN FETCH s.department dept
            LEFT JOIN FETCH s.assignedOfficer off
            LEFT JOIN FETCH off.user offUser
            WHERE s.id = :id
            """)
    Optional<ServiceRequest> findByIdWithDetails(@Param("id") Long id);
}
