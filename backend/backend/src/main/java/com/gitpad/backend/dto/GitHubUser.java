package com.gitpad.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

public record GitHubUser(
        String login,
        @JsonProperty("avatar_url") String avatarUrl,
        @JsonProperty("html_url") String htmlUrl,
        String name
) {}
