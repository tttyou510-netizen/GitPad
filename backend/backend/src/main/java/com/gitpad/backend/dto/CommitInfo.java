package com.gitpad.backend.dto;

public record CommitInfo(
        String hash,
        String author,
        String relativeTime,
        String message
) {}
