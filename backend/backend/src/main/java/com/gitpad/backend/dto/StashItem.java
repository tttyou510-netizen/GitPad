package com.gitpad.backend.dto;

public record StashItem(
        String index,
        String branch,
        String message
) {}
