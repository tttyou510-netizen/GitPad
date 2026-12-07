package com.gitpad.backend.dto;

public record RepoInfo(
        String name,
        String fullName,
        String cloneUrl,
        String htmlUrl,
        String defaultBranch,
        boolean isLocal,
        String localPath,
        String currentBranch,
        boolean hasChanges
) {}