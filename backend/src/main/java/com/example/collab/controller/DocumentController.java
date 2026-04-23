package com.example.collab.controller;

import com.example.collab.model.Document;
import com.example.collab.model.Slide;
import com.example.collab.service.DocumentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/documents")
public class DocumentController {

    @Autowired
    private DocumentService documentService;

    @GetMapping
    public List<Document> getAll() {
        return documentService.getAllDocuments();
    }

    @GetMapping("/{id}")
    public Document getById(@PathVariable Long id) {
        return documentService.getDocumentById(id);
    }

    @PostMapping
    public Document create(@RequestBody Map<String, String> payload) {
        String title = payload.get("title");
        return documentService.createDocument(title);
    }

    @PostMapping("/{id}/slides")
    public Slide addSlide(@PathVariable Long id) {
        return documentService.addSlide(id);
    }
}
