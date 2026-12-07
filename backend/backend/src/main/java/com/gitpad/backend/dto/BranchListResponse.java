package com.gitpad.backend.dto;

import java.util.List;

public record BranchListResponse(
        String currentBranch,
        List<String> branches
) {}
