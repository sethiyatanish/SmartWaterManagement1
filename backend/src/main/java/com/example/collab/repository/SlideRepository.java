package com.example.collab.repository;

import com.example.collab.model.Slide;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface SlideRepository extends JpaRepository<Slide, Long> {
    List<Slide> findByDocumentIdOrderByOrderIndexAsc(Long documentId);
}
