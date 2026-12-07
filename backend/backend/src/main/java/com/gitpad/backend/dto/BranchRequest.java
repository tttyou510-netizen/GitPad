package com.gitpad.backend.dto;

public record BranchRequest(
        String path,
        String name,
        Boolean create
) {}
