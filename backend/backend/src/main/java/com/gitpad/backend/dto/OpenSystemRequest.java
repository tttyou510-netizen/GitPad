package com.gitpad.backend.dto;

public record OpenSystemRequest(
        String path,
        String target
) {}
