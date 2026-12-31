package com.smartcity.app.repository;

import com.smartcity.app.entity.Officer;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface OfficerRepository extends JpaRepository<Officer, Long> {

    Optional<Officer> findByUserId(Long userId);

    boolean existsByEmployeeCodeIgnoreCase(String employeeCode);

    long countByActiveTrue();

    long countByDepartmentId(Long departmentId);

    List<Officer> findByDepartmentIdAndActiveTrue(Long departmentId);

    @Query("""
            SELECT o FROM Officer o
            JOIN FETCH o.user u
            JOIN FETCH o.department d
            WHERE (:departmentId IS NULL OR d.id = :departmentId)
              AND (:search IS NULL OR :search = ''
                   OR LOWER(u.fullName) LIKE LOWER(CONCAT('%', :search, '%'))
                   OR LOWER(u.email) LIKE LOWER(CONCAT('%', :search, '%'))
                   OR LOWER(o.employeeCode) LIKE LOWER(CONCAT('%', :search, '%'))
                   OR LOWER(o.designation) LIKE LOWER(CONCAT('%', :search, '%')))
            """)
    Page<Officer> searchOfficers(@Param("departmentId") Long departmentId, @Param("search") String search, Pageable pageable);

    @Query("SELECT o FROM Officer o JOIN FETCH o.user u JOIN FETCH o.department d WHERE o.id = :id")
    Optional<Officer> findByIdWithDetails(@Param("id") Long id);
}
