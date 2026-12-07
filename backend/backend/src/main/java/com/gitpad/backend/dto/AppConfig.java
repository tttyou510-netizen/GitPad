package com.gitpad.backend.dto;

public record AppConfig(
        String githubToken,
        String workspacePath
) {}