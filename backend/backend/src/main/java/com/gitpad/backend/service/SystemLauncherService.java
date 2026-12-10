package com.gitpad.backend.service;

import com.gitpad.backend.dto.CommandResult;
import org.springframework.stereotype.Service;

import java.io.File;
import java.io.IOException;

@Service
public class SystemLauncherService {

    public CommandResult openTarget(String path, String target) {
        if (path == null || path.isBlank()) {
            return new CommandResult(false, "Folder path is required.");
        }
        File folder = new File(path.trim());
        if (!folder.exists()) {
            return new CommandResult(false, "Folder does not exist: " + path);
        }

        String targetType = target == null ? "" : target.trim().toLowerCase();
        try {
            ProcessBuilder pb;
            switch (targetType) {
                case "vscode" -> pb = new ProcessBuilder("cmd", "/c", "code", folder.getAbsolutePath());
                case "idea" -> pb = new ProcessBuilder("cmd", "/c", "idea64.exe", folder.getAbsolutePath());
                case "terminal" -> pb = new ProcessBuilder("cmd", "/c", "start", "cmd", "/K", "cd /d \"" + folder.getAbsolutePath() + "\"");
                case "explorer" -> pb = new ProcessBuilder("explorer.exe", folder.getAbsolutePath());
                default -> {
                    return new CommandResult(false, "Unsupported target: " + target);
                }
            }
            pb.start();
            return new CommandResult(true, "Launched " + targetType + " for " + folder.getName());
        } catch (IOException e) {
            return new CommandResult(false, "Failed to launch " + targetType + ": " + e.getMessage());
        }
    }
}
