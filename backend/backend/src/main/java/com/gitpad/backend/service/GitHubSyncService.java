package com.gitpad.backend.service;

import com.gitpad.backend.dto.AppConfig;
import com.gitpad.backend.dto.CommandResult;
import com.gitpad.backend.dto.GitHubUser;
import com.gitpad.backend.dto.RepoInfo;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;
import tools.jackson.databind.JsonNode;

import java.io.File;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.*;

@Service
@RequiredArgsConstructor
public class GitHubSyncService {

    private static final Set<String> IGNORED_DIRS = Set.of(
            ".git", "node_modules", "target", "dist", "dist-windows", ".idea", ".mvn"
    );

    private final ConfigService configService;
    private final GitCommandExecutor gitExecutor;
    private final RestClient restClient = RestClient.create("https://api.github.com");

    public List<RepoInfo> fetchAndMatchRepos() {
        AppConfig config = configService.getConfig();
        if (config.githubToken() == null || config.githubToken().isBlank()) {
            return List.of();
        }

        // 1. Scan local workspace folders (up to 2 levels deep) and map remote URL -> local path
        Map<String, String> localRepoMap = scanLocalWorkspace(config.workspacePath());

        // 2. Fetch repos from GitHub API
        JsonNode[] githubRepos = restClient.get()
                .uri("/user/repos?sort=updated&per_page=100")
                .header("Authorization", "Bearer " + config.githubToken().trim())
                .header("Accept", "application/vnd.github+json")
                .retrieve()
                .body(JsonNode[].class);

        if (githubRepos == null) return List.of();

        List<RepoInfo> result = new ArrayList<>();
        for (JsonNode repo : githubRepos) {
            String name = repo.path("name").asText("");
            String fullName = repo.path("full_name").asText("");
            String cloneUrl = repo.path("clone_url").asText("");
            String htmlUrl = repo.path("html_url").asText("");
            String defaultBranch = repo.hasNonNull("default_branch")
                    ? repo.get("default_branch").asText("main")
                    : "main";

            String normalizedUrl = normalizeGitUrl(cloneUrl);
            String localPath = localRepoMap.get(normalizedUrl);
            boolean isLocal = localPath != null;

            String currentBranch = defaultBranch;
            boolean hasChanges = false;

            if (isLocal) {
                CommandResult branchRes = gitExecutor.execute(localPath, List.of("git", "rev-parse", "--abbrev-ref", "HEAD"));
                if (branchRes.success()) currentBranch = branchRes.output().trim();

                CommandResult statusRes = gitExecutor.execute(localPath, List.of("git", "status", "--porcelain"));
                hasChanges = statusRes.success() && !statusRes.output().equals("Command executed successfully.");
            }

            result.add(new RepoInfo(name, fullName, cloneUrl, htmlUrl, defaultBranch, isLocal, localPath, currentBranch, hasChanges));
        }
        return result;
    }

    public GitHubUser fetchAuthenticatedUser() {
        String token = requireToken();
        try {
            JsonNode userNode = restClient.get()
                    .uri("/user")
                    .header("Authorization", "Bearer " + token)
                    .header("Accept", "application/vnd.github+json")
                    .retrieve()
                    .body(JsonNode.class);

            if (userNode == null || !userNode.hasNonNull("login")) {
                throw new IllegalStateException("Unable to resolve GitHub user profile.");
            }

            String login = userNode.path("login").asText("");
            String avatarUrl = userNode.path("avatar_url").asText("");
            String htmlUrl = userNode.path("html_url").asText("");
            String displayName = userNode.hasNonNull("name") && !userNode.get("name").asText("").isBlank()
                    ? userNode.get("name").asText()
                    : login;

            return new GitHubUser(login, avatarUrl, htmlUrl, displayName);
        } catch (RestClientResponseException ex) {
            throw new IllegalStateException("GitHub API error (" + ex.getStatusCode().value() + "): check your token.");
        }
    }

    public JsonNode createGitHubRepository(String name, String description, boolean isPrivate) {
        String token = requireToken();
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("name", name.trim());
        body.put("description", description == null ? "" : description.trim());
        body.put("private", isPrivate);
        body.put("auto_init", false);

        try {
            JsonNode created = restClient.post()
                    .uri("/user/repos")
                    .header("Authorization", "Bearer " + token)
                    .header("Accept", "application/vnd.github+json")
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(body)
                    .retrieve()
                    .body(JsonNode.class);

            if (created == null || !created.hasNonNull("clone_url")) {
                throw new IllegalStateException("GitHub did not return repository metadata.");
            }
            return created;
        } catch (RestClientResponseException ex) {
            throw new IllegalStateException(
                    "GitHub repo creation failed (" + ex.getStatusCode().value() + "): " + ex.getResponseBodyAsString()
            );
        }
    }

    private String requireToken() {
        AppConfig config = configService.getConfig();
        if (config.githubToken() == null || config.githubToken().isBlank()) {
            throw new IllegalStateException("GitHub token is not configured.");
        }
        return config.githubToken().trim();
    }

    private Map<String, String> scanLocalWorkspace(String workspacePath) {
        Map<String, String> map = new HashMap<>();
        if (workspacePath == null || workspacePath.isBlank()) return map;

        File root = new File(workspacePath);
        File[] levelOneFolders = root.listFiles(File::isDirectory);
        if (levelOneFolders == null) return map;

        for (File folder : levelOneFolders) {
            if (IGNORED_DIRS.contains(folder.getName())) continue;

            if (tryRegisterLocalRepo(folder, map)) {
                continue;
            }

            // Scan one nested level deeper (e.g. C:\projects\safqa.app\safqa.app)
            File[] levelTwoFolders = folder.listFiles(File::isDirectory);
            if (levelTwoFolders == null) continue;
            for (File subFolder : levelTwoFolders) {
                if (IGNORED_DIRS.contains(subFolder.getName())) continue;
                tryRegisterLocalRepo(subFolder, map);
            }
        }
        return map;
    }

    private boolean tryRegisterLocalRepo(File folder, Map<String, String> map) {
        Path gitDir = folder.toPath().resolve(".git");
        if (!Files.exists(gitDir)) {
            return false;
        }
        CommandResult res = gitExecutor.execute(folder.getAbsolutePath(), List.of("git", "remote", "get-url", "origin"));
        if (res.success() && !res.output().isBlank() && !res.output().equals("Command executed successfully.")) {
            map.putIfAbsent(normalizeGitUrl(res.output().trim()), folder.getAbsolutePath());
            return true;
        }
        return false;
    }

    private String normalizeGitUrl(String url) {
        return url.toLowerCase().replace(".git", "").trim();
    }
}
