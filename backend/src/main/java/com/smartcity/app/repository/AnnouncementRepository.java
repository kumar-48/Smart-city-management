package com.smartcity.app.repository;

import com.smartcity.app.entity.Announcement;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface AnnouncementRepository extends JpaRepository<Announcement, Long> {

    @Query(value = """
            SELECT a FROM Announcement a
            LEFT JOIN FETCH a.publishedBy u
            WHERE (:activeOnly = false OR a.active = true)
              AND (:category IS NULL OR :category = '' OR LOWER(a.category) = LOWER(:category))
            ORDER BY a.createdAt DESC
            """,
            countQuery = """
            SELECT COUNT(a) FROM Announcement a
            WHERE (:activeOnly = false OR a.active = true)
              AND (:category IS NULL OR :category = '' OR LOWER(a.category) = LOWER(:category))
            """)
    Page<Announcement> findAnnouncements(
            @Param("activeOnly") boolean activeOnly,
            @Param("category") String category,
            Pageable pageable
    );

    long countByActiveTrue();
}
