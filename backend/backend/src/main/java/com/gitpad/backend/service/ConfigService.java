package com.gitpad.backend.service;

import com.gitpad.backend.dto.AppConfig;
import org.springframework.stereotype.Service;
import tools.jackson.databind.ObjectMapper;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;

@Service
public class ConfigService {

    private final ObjectMapper mapper = new ObjectMapper();
    private final Path configPath = Path.of(System.getProperty("user.home"), ".gitpad", "config.json");

    public AppConfig getConfig() {
        if (!Files.exists(configPath)) {
            return new AppConfig("", "");
        }
        return mapper.readValue(configPath.toFile(), AppConfig.class);
    }

    public AppConfig saveConfig(AppConfig config) {
        try {
            Files.createDirectories(configPath.getParent());
            mapper.writerWithDefaultPrettyPrinter().writeValue(configPath.toFile(), config);
            return config;
        } catch (IOException e) {
            throw new RuntimeException("Failed to save config: " + e.getMessage());
        }
    }
}