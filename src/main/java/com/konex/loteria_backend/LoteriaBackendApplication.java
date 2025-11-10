package com.konex.loteria_backend;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.domain.EntityScan;
import org.springframework.context.annotation.ComponentScan;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;
@SpringBootApplication
@EntityScan(basePackages = "com.konex.loteria.model")
@EnableJpaRepositories(basePackages = "com.konex.loteria.repository")
@ComponentScan(basePackages = {
        "com.konex.loteria_backend",
        "com.konex.loteria"
})
public class LoteriaBackendApplication {
    public static void main(String[] args) {
        SpringApplication.run(LoteriaBackendApplication.class, args);
    }
}
