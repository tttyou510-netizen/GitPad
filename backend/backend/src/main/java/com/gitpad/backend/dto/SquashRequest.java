package com.gitpad.backend.dto;

public record SquashRequest(
        String path,
        Integer count,
        String message
) {}
