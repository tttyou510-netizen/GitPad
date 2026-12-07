package com.gitpad.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

public record CreateRepoRequest(
        String name,
        String description,
        @JsonProperty("isPrivate") Boolean isPrivate,
        String localPath
) {}
