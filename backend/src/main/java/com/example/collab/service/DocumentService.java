package com.example.collab.service;

import com.example.collab.model.Document;
import com.example.collab.model.Slide;
import com.example.collab.repository.DocumentRepository;
import com.example.collab.repository.SlideRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class DocumentService {
    @Autowired
    private DocumentRepository documentRepository;

    @Autowired
    private SlideRepository slideRepository;

    @Transactional(readOnly = true)
    public List<Document> getAllDocuments() {
        return documentRepository.findAll();
    }

    @Transactional(readOnly = true)
    public Document getDocumentById(Long id) {
        return documentRepository.findById(id).orElse(null);
    }

    @Transactional
    public Document createDocument(String title) {
        Document doc = new Document();
        doc.setTitle(title);
        doc = documentRepository.save(doc);

        Slide slide = new Slide();
        slide.setDocument(doc);
        slide.setContent("{\"title\": \"Welcome\", \"body\": \"Start typing...\"}");
        slide.setOrderIndex(0);
        slideRepository.save(slide);

        System.out.println("Created Document: " + title);
        return doc;
    }

    @Transactional
    public void saveSlide(Long slideId, String content) {
        try {
            slideRepository.findById(slideId).ifPresent(slide -> {
                slide.setContent(content);
                slideRepository.saveAndFlush(slide); // Force commit to database
                System.out.println("SUCCESS: Slide " + slideId + " saved to MySQL.");
            });
        } catch (Exception e) {
            System.err.println("ERROR: Failed to save slide " + slideId + ": " + e.getMessage());
        }
    }

    @Transactional
    public Slide addSlide(Long documentId) {
        Document doc = documentRepository.findById(documentId).orElseThrow();
        List<Slide> slides = slideRepository.findByDocumentIdOrderByOrderIndexAsc(documentId);
        
        Slide slide = new Slide();
        slide.setDocument(doc);
        slide.setContent("{\"title\": \"New Slide\", \"body\": \"\"}");
        slide.setOrderIndex(slides.size());
        
        System.out.println("Added New Slide to Document: " + documentId);
        return slideRepository.save(slide);
    }
}
