package com.gitpad.backend.controller;

import com.gitpad.backend.dto.AppConfig;
import com.gitpad.backend.dto.BranchListResponse;
import com.gitpad.backend.dto.BranchRequest;
import com.gitpad.backend.dto.CommandResult;
import com.gitpad.backend.dto.CommitInfo;
import com.gitpad.backend.dto.CreateRepoRequest;
import com.gitpad.backend.dto.GitHubUser;
import com.gitpad.backend.dto.RepoInfo;
import com.gitpad.backend.dto.RevertRequest;
import com.gitpad.backend.service.ConfigService;
import com.gitpad.backend.service.FolderPickerService;
import com.gitpad.backend.service.GitHubSyncService;
import com.gitpad.backend.service.GitOperationsService;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.SpringApplication;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import tools.jackson.databind.JsonNode;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class GitPadController {

    private final ConfigService configService;
    private final GitHubSyncService syncService;
    private final GitOperationsService gitOperations;
    private final FolderPickerService folderPickerService;
    private final ConfigurableApplicationContext applicationContext;

    // --- Config Endpoints ---
    @GetMapping("/config")
    public ResponseEntity<AppConfig> getConfig() {
        return ResponseEntity.ok(configService.getConfig());
    }

    @PostMapping("/config")
    public ResponseEntity<AppConfig> saveConfig(@RequestBody AppConfig config) {
        return ResponseEntity.ok(configService.saveConfig(config));
    }

    // --- GitHub Profile & Repositories Endpoints ---
    @GetMapping("/github/user")
    public ResponseEntity<?> getGitHubUser() {
        try {
            GitHubUser user = syncService.fetchAuthenticatedUser();
            return ResponseEntity.ok(user);
        } catch (IllegalStateException ex) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", ex.getMessage()));
        }
    }

    @GetMapping("/repos")
    public ResponseEntity<List<RepoInfo>> getRepos() {
        return ResponseEntity.ok(syncService.fetchAndMatchRepos());
    }

    @PostMapping("/repos/create")
    public ResponseEntity<?> createRepo(@RequestBody CreateRepoRequest request) {
        if (request == null || request.name() == null || request.name().isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Repository name is required."));
        }
        String repoName = request.name().trim();
        if (repoName.chars().anyMatch(Character::isWhitespace)) {
            return ResponseEntity.badRequest().body(Map.of("error", "Repository name cannot contain spaces."));
        }

        try {
            boolean isPrivate = Boolean.TRUE.equals(request.isPrivate());
            JsonNode created = syncService.createGitHubRepository(repoName, request.description(), isPrivate);

            String actualName = created.path("name").asText(repoName);
            String fullName = created.path("full_name").asText(actualName);
            String cloneUrl = created.path("clone_url").asText("");
            String htmlUrl = created.path("html_url").asText("");

            RepoInfo repoInfo = gitOperations.initializeAndPushNewRepo(
                    request.localPath(),
                    actualName,
                    request.description(),
                    fullName,
                    cloneUrl,
                    htmlUrl
            );
            return ResponseEntity.ok(repoInfo);
        } catch (IllegalStateException ex) {
            return ResponseEntity.badRequest().body(Map.of("error", ex.getMessage()));
        }
    }

    // --- Git Operations Endpoints ---
    @PostMapping("/git/push")
    public ResponseEntity<CommandResult> quickPush(@RequestBody Map<String, String> payload) {
        CommandResult result = gitOperations.quickPush(
                payload.get("path"),
                payload.getOrDefault("message", "Update via GitPad")
        );
        return toCommandResponse(result);
    }

    @PostMapping("/git/pull")
    public ResponseEntity<CommandResult> pull(@RequestBody Map<String, String> payload) {
        return toCommandResponse(gitOperations.pull(payload.get("path")));
    }

    @PostMapping("/git/status")
    public ResponseEntity<CommandResult> status(@RequestBody Map<String, String> payload) {
        return toCommandResponse(gitOperations.status(payload.get("path")));
    }

    @PostMapping("/git/clone")
    public ResponseEntity<CommandResult> cloneRepo(@RequestBody Map<String, String> payload) {
        return toCommandResponse(gitOperations.cloneRepo(payload.get("cloneUrl")));
    }

    @GetMapping("/git/commits")
    public ResponseEntity<List<CommitInfo>> getCommits(@RequestParam("path") String path) {
        return ResponseEntity.ok(gitOperations.getCommits(path));
    }

    @GetMapping("/git/branches")
    public ResponseEntity<BranchListResponse> getBranches(@RequestParam("path") String path) {
        return ResponseEntity.ok(gitOperations.getBranches(path));
    }

    @PostMapping("/git/branch")
    public ResponseEntity<CommandResult> switchOrCreateBranch(@RequestBody BranchRequest request) {
        boolean create = Boolean.TRUE.equals(request.create());
        return toCommandResponse(gitOperations.switchOrCreateBranch(request.path(), request.name(), create));
    }

    @PostMapping("/git/revert")
    public ResponseEntity<CommandResult> revertCommit(@RequestBody RevertRequest request) {
        return toCommandResponse(gitOperations.revertCommit(request.path(), request.hash()));
    }

    // --- Desktop App Lifecycle & Native Helpers ---
    @PostMapping("/system/pick-folder")
    public ResponseEntity<?> pickFolder(@RequestBody(required = false) Map<String, String> payload) {
        String initialPath = payload != null ? payload.get("initialPath") : null;
        if (initialPath == null || initialPath.isBlank()) {
            initialPath = configService.getConfig().workspacePath();
        }
        try {
            return folderPickerService.pickFolder(initialPath)
                    .<ResponseEntity<?>>map(path -> ResponseEntity.ok(Map.of("cancelled", false, "path", path)))
                    .orElseGet(() -> ResponseEntity.ok(Map.of("cancelled", true, "path", "")));
        } catch (IllegalStateException ex) {
            return ResponseEntity.badRequest().body(Map.of("error", ex.getMessage()));
        }
    }

    @PostMapping("/system/shutdown")
    public ResponseEntity<Map<String, String>> shutdown() {
        Thread shutdownThread = new Thread(() -> {
            try {
                Thread.sleep(250);
            } catch (InterruptedException ignored) {
                Thread.currentThread().interrupt();
            }
            int code = SpringApplication.exit(applicationContext, () -> 0);
            System.exit(code);
        }, "gitpad-shutdown");
        shutdownThread.setDaemon(false);
        shutdownThread.start();
        return ResponseEntity.ok(Map.of("status", "shutting_down"));
    }

    private ResponseEntity<CommandResult> toCommandResponse(CommandResult result) {
        return result.success()
                ? ResponseEntity.ok(result)
                : ResponseEntity.badRequest().body(result);
    }
}
