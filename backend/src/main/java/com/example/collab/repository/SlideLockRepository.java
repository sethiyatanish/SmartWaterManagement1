package com.example.collab.repository;

import com.example.collab.model.SlideLock;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface SlideLockRepository extends JpaRepository<SlideLock, Long> {
    Optional<SlideLock> findBySlideId(Long slideId);
    void deleteByUserId(Long userId);
}
