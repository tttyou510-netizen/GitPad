package com.gitpad.backend.dto;

public record StashRequest(
        String path,
        String message,
        String index
) {}
