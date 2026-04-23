package com.example.collab;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class CollabApplication {
    public static void main(String[] args) {
        SpringApplication.run(CollabApplication.class, args);
        System.out.println("=======================================");
        System.out.println("COLLAB BACKEND IS RUNNING ON PORT 8080");
        System.out.println("=======================================");
    }
}
