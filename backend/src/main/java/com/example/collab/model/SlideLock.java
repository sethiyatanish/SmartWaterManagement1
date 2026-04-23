package com.example.collab.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "slide_locks")
public class SlideLock {
    @Id
    private Long slideId;

    @ManyToOne
    @JoinColumn(name = "user_id")
    private User user;

    private LocalDateTime lockedAt;

    public Long getSlideId() { return slideId; }
    public void setSlideId(Long slideId) { this.slideId = slideId; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public LocalDateTime getLockedAt() { return lockedAt; }
    public void setLockedAt(LocalDateTime lockedAt) { this.lockedAt = lockedAt; }
}
