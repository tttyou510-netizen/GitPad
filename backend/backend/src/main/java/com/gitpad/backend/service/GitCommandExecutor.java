package com.gitpad.backend.service;

import com.gitpad.backend.dto.CommandResult;
import org.springframework.stereotype.Service;

import java.io.BufferedReader;
import java.io.File;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Base64;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class GitCommandExecutor {

    public CommandResult execute(String workingDir, List<String> command) {
        return executeAuthenticated(workingDir, command, null);
    }

    public CommandResult executeAuthenticated(String workingDir, List<String> command, String githubToken) {
        String encodedAuth = null;
        String cleanToken = (githubToken == null || githubToken.isBlank()) ? null : githubToken.trim();
        List<String> finalCommand = command;

        if (cleanToken != null && !command.isEmpty() && "git".equals(command.get(0))) {
            encodedAuth = Base64.getEncoder().encodeToString(
                    ("x-access-token:" + cleanToken).getBytes(StandardCharsets.UTF_8)
            );
            List<String> authCmd = new ArrayList<>(command.size() + 2);
            authCmd.add("git");
            authCmd.add("-c");
            authCmd.add("http.https://github.com/.extraheader=AUTHORIZATION: basic " + encodedAuth);
            authCmd.addAll(command.subList(1, command.size()));
            finalCommand = authCmd;
        }

        try {
            File dir = new File(workingDir);
            if (!dir.exists() || !dir.isDirectory()) {
                return new CommandResult(false, "Directory not found: " + workingDir);
            }

            ProcessBuilder builder = new ProcessBuilder(finalCommand);
            builder.directory(dir);
            builder.redirectErrorStream(true);
            builder.environment().put("GIT_TERMINAL_PROMPT", "0");

            Process process = builder.start();
            String output;
            try (BufferedReader reader = new BufferedReader(
                    new InputStreamReader(process.getInputStream(), StandardCharsets.UTF_8))) {
                output = reader.lines().collect(Collectors.joining("\n"));
            }

            int exitCode = process.waitFor();
            String sanitized = sanitizeOutput(output, cleanToken, encodedAuth);
            return new CommandResult(exitCode == 0, sanitized.isEmpty() ? "Command executed successfully." : sanitized);
        } catch (Exception e) {
            String sanitizedErr = sanitizeOutput(e.getMessage(), cleanToken, encodedAuth);
            return new CommandResult(false, "Execution error: " + sanitizedErr);
        }
    }

    private String sanitizeOutput(String output, String token, String encodedAuth) {
        if (output == null) return "";
        String clean = output;
        if (token != null && !token.isEmpty()) {
            clean = clean.replace(token, "***");
        }
        if (encodedAuth != null && !encodedAuth.isEmpty()) {
            clean = clean.replace(encodedAuth, "***");
        }
        return clean;
    }
}
