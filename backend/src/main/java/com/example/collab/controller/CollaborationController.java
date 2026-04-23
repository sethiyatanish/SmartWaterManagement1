package com.example.collab.controller;

import com.example.collab.model.Slide;
import com.example.collab.service.DocumentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.SendTo;
import org.springframework.stereotype.Controller;

import java.util.Map;

@Controller
public class CollaborationController {

    @Autowired
    private DocumentService documentService;

    @Autowired
    private com.example.collab.service.LockService lockService;

    @MessageMapping("/edit-slide/{docId}")
    @SendTo("/topic/document/{docId}")
    public Map<String, Object> editSlide(@DestinationVariable Long docId, Map<String, Object> payload) {
        Long slideId = Long.valueOf(payload.get("slideId").toString());
        String content = payload.get("content").toString();
        documentService.saveSlide(slideId, content);
        return payload;
    }

    @MessageMapping("/lock-slide/{docId}")
    @SendTo("/topic/document/{docId}/locks")
    public Map<String, Object> lockSlide(@DestinationVariable Long docId, Map<String, Object> payload) {
        Long slideId = Long.valueOf(payload.get("slideId").toString());
        String username = payload.get("username").toString();
        String action = payload.get("action").toString();

        if ("LOCK".equals(action)) {
            lockService.acquireLock(slideId, username);
        } else {
            lockService.releaseLock(slideId);
        }
        return payload;
    }

    @MessageMapping("/chat/{docId}")
    @SendTo("/topic/document/{docId}/chat")
    public Map<String, Object> chat(@DestinationVariable Long docId, Map<String, Object> payload) {
        return payload;
    }

    @MessageMapping("/presence/{docId}")
    @SendTo("/topic/document/{docId}/presence")
    public java.util.List<String> presence(@DestinationVariable Long docId, Map<String, Object> payload) {
        return java.util.Arrays.asList(payload.get("username").toString());
    }
}
