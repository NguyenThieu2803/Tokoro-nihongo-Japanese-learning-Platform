package com.jlp_backend;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class JlpBackendApplication {
        public static void main(String[] args)  {

        SpringApplication.run(JlpBackendApplication.class, args);
    }
}