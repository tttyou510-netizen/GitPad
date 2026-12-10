package com.gitpad.backend.dto;

public record PortProcess(
        int port,
        String pid,
        String processName
) {}
