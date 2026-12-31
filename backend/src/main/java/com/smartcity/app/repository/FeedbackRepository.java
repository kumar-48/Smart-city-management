package com.smartcity.app.repository;

import com.smartcity.app.entity.Feedback;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface FeedbackRepository extends JpaRepository<Feedback, Long> {

    @Query(value = """
            SELECT f FROM Feedback f
            JOIN FETCH f.citizen cit
            LEFT JOIN FETCH f.complaint c
            WHERE (:citizenId IS NULL OR cit.id = :citizenId)
            ORDER BY f.createdAt DESC
            """,
            countQuery = """
            SELECT COUNT(f) FROM Feedback f
            JOIN f.citizen cit
            WHERE (:citizenId IS NULL OR cit.id = :citizenId)
            """)
    Page<Feedback> findAllWithDetails(@Param("citizenId") Long citizenId, Pageable pageable);

    @Query("SELECT AVG(f.rating) FROM Feedback f")
    Double findAverageRating();
}
