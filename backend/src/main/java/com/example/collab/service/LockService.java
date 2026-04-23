package com.example.collab.service;

import com.example.collab.model.SlideLock;
import com.example.collab.model.User;
import com.example.collab.repository.SlideLockRepository;
import com.example.collab.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class LockService {
    @Autowired
    private SlideLockRepository slideLockRepository;
    
    @Autowired
    private UserRepository userRepository;

    @Transactional
    public SlideLock acquireLock(Long slideId, String username) {
        Optional<User> userOpt = userRepository.findByUsername(username);
        if (!userOpt.isPresent()) return null;
        
        User user = userOpt.get();

        Optional<SlideLock> existingLock = slideLockRepository.findBySlideId(slideId);
        if (existingLock.isPresent()) {
            if (existingLock.get().getUser().getId().equals(user.getId())) {
                return existingLock.get();
            }
            return null;
        }

        SlideLock lock = new SlideLock();
        lock.setSlideId(slideId);
        lock.setUser(user);
        lock.setLockedAt(LocalDateTime.now());
        return slideLockRepository.save(lock);
    }

    @Transactional
    public void releaseLock(Long slideId) {
        slideLockRepository.deleteById(slideId);
    }

    public List<SlideLock> getAllLocks() {
        return slideLockRepository.findAll();
    }
}
