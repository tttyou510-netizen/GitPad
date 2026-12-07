package com.gitpad.backend.dto;

public record CommandResult(
        boolean success,
        String output
) {}