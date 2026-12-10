package com.gitpad.backend.controller;

import com.gitpad.backend.dto.AppConfig;
import com.gitpad.backend.dto.BranchListResponse;
import com.gitpad.backend.dto.BranchRequest;
import com.gitpad.backend.dto.CommandResult;
import com.gitpad.backend.dto.CommitInfo;
import com.gitpad.backend.dto.CreateRepoRequest;
import com.gitpad.backend.dto.GitHubUser;
import com.gitpad.backend.dto.KillPortRequest;
import com.gitpad.backend.dto.OpenSystemRequest;
import com.gitpad.backend.dto.PortProcess;
import com.gitpad.backend.dto.RepoInfo;
import com.gitpad.backend.dto.RevertRequest;
import com.gitpad.backend.dto.SquashRequest;
import com.gitpad.backend.dto.StashItem;
import com.gitpad.backend.dto.StashRequest;
import com.gitpad.backend.service.ConfigService;
import com.gitpad.backend.service.FolderPickerService;
import com.gitpad.backend.service.GitHubSyncService;
import com.gitpad.backend.service.GitOperationsService;
import com.gitpad.backend.service.PortManagementService;
import com.gitpad.backend.service.SystemLauncherService;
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
    private final SystemLauncherService systemLauncherService;
    private final PortManagementService portManagementService;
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

    @PostMapping("/repos/pull-all")
    public ResponseEntity<CommandResult> pullAllRepos() {
        List<RepoInfo> repos = syncService.fetchAndMatchRepos();
        return toCommandResponse(gitOperations.pullAllRepos(repos));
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
    public ResponseEntity<List<CommitInfo>> getCommits(
            @RequestParam("path") String path,
            @RequestParam(value = "search", required = false) String search
    ) {
        return ResponseEntity.ok(gitOperations.getCommits(path, search));
    }

    @PostMapping("/git/squash")
    public ResponseEntity<CommandResult> squashCommits(@RequestBody SquashRequest request) {
        int count = (request.count() != null && request.count() >= 2) ? request.count() : 2;
        return toCommandResponse(gitOperations.squashCommits(request.path(), count, request.message()));
    }

    @GetMapping("/git/stashes")
    public ResponseEntity<List<StashItem>> getStashes(@RequestParam("path") String path) {
        return ResponseEntity.ok(gitOperations.getStashes(path));
    }

    @PostMapping("/git/stash")
    public ResponseEntity<CommandResult> stashPush(@RequestBody StashRequest request) {
        return toCommandResponse(gitOperations.stashPush(request.path(), request.message()));
    }

    @PostMapping("/git/stash-apply")
    public ResponseEntity<CommandResult> stashApply(@RequestBody StashRequest request) {
        return toCommandResponse(gitOperations.stashApply(request.path(), request.index()));
    }

    @PostMapping("/git/stash-drop")
    public ResponseEntity<CommandResult> stashDrop(@RequestBody StashRequest request) {
        return toCommandResponse(gitOperations.stashDrop(request.path(), request.index()));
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
    @PostMapping("/system/open")
    public ResponseEntity<CommandResult> openTarget(@RequestBody OpenSystemRequest request) {
        return toCommandResponse(systemLauncherService.openTarget(request.path(), request.target()));
    }

    @GetMapping("/system/ports")
    public ResponseEntity<List<PortProcess>> getActivePorts() {
        return ResponseEntity.ok(portManagementService.getActiveDevPorts());
    }

    @PostMapping("/system/kill-port")
    public ResponseEntity<CommandResult> killPort(@RequestBody KillPortRequest request) {
        return toCommandResponse(portManagementService.killPortProcess(request.pid()));
    }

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
