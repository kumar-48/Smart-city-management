package com.smartcity.app.repository;

import com.smartcity.app.entity.ComplaintHistory;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ComplaintHistoryRepository extends JpaRepository<ComplaintHistory, Long> {

    @Query("""
            SELECT h FROM ComplaintHistory h
            LEFT JOIN FETCH h.changedBy u
            WHERE h.complaint.id = :complaintId
            ORDER BY h.createdAt DESC
            """)
    List<ComplaintHistory> findByComplaintIdOrderByCreatedAtDesc(@Param("complaintId") Long complaintId);

    @Query("""
            SELECT h FROM ComplaintHistory h
            JOIN FETCH h.complaint c
            LEFT JOIN FETCH h.changedBy u
            ORDER BY h.createdAt DESC
            """)
    List<ComplaintHistory> findRecentHistory(Pageable pageable);
}
