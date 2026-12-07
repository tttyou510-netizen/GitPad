package com.gitpad.backend.dto;

public record RevertRequest(
        String path,
        String hash
) {}
