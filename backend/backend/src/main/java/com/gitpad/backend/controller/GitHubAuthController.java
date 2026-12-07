package com.gitpad.backend.controller;

import com.gitpad.backend.dto.AppConfig;
import com.gitpad.backend.service.ConfigService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.web.server.servlet.context.ServletWebServerApplicationContext;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestClient;
import org.springframework.web.servlet.view.RedirectView;
import org.springframework.web.util.UriComponentsBuilder;
import tools.jackson.databind.JsonNode;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.Map;

@RestController
@RequestMapping("/api/auth/github")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class GitHubAuthController {

    private final ConfigService configService;
    private final ObjectProvider<ServletWebServerApplicationContext> webServerContextProvider;
    private final RestClient oauthClient = RestClient.create("https://github.com");

    @Value("${github.oauth.client-id:${GITHUB_CLIENT_ID:}}")
    private String clientId;

    @Value("${github.oauth.client-secret:${GITHUB_CLIENT_SECRET:}}")
    private String clientSecret;

    @Value("${gitpad.frontend-url:}")
    private String configuredFrontendUrl;

    @GetMapping("/login")
    public RedirectView login() {
        String targetBaseUrl = resolveFrontendBaseUrl();
        if (clientId == null || clientId.isBlank()) {
            String msg = URLEncoder.encode(
                    "GitHub OAuth Client ID is not configured on backend. Paste a Personal Access Token instead.",
                    StandardCharsets.UTF_8
            );
            return new RedirectView(targetBaseUrl + "/?auth_error=" + msg);
        }

        String authorizeUrl = UriComponentsBuilder
                .fromUriString("https://github.com/login/oauth/authorize")
                .queryParam("client_id", clientId)
                .queryParam("scope", "repo read:user")
                .build()
                .toUriString();

        return new RedirectView(authorizeUrl);
    }

    @GetMapping("/callback")
    public RedirectView callback(@RequestParam(value = "code", required = false) String code,
                                 @RequestParam(value = "error", required = false) String error) {
        String targetBaseUrl = resolveFrontendBaseUrl();

        if (error != null && !error.isBlank()) {
            return new RedirectView(targetBaseUrl + "/?auth_error=" + URLEncoder.encode(error, StandardCharsets.UTF_8));
        }

        if (code == null || code.isBlank() || clientId.isBlank() || clientSecret.isBlank()) {
            String msg = URLEncoder.encode("OAuth callback missing code or client credentials.", StandardCharsets.UTF_8);
            return new RedirectView(targetBaseUrl + "/?auth_error=" + msg);
        }

        try {
            JsonNode tokenResponse = oauthClient.post()
                    .uri("/login/oauth/access_token")
                    .contentType(MediaType.APPLICATION_JSON)
                    .header("Accept", "application/json")
                    .body(Map.of(
                            "client_id", clientId,
                            "client_secret", clientSecret,
                            "code", code
                    ))
                    .retrieve()
                    .body(JsonNode.class);

            if (tokenResponse == null || !tokenResponse.hasNonNull("access_token")) {
                String msg = URLEncoder.encode("Failed to exchange OAuth code for token.", StandardCharsets.UTF_8);
                return new RedirectView(targetBaseUrl + "/?auth_error=" + msg);
            }

            String token = tokenResponse.get("access_token").asText();
            AppConfig existing = configService.getConfig();
            configService.saveConfig(new AppConfig(token, existing.workspacePath()));
            return new RedirectView(targetBaseUrl + "/?auth=success");
        } catch (Exception ex) {
            String msg = URLEncoder.encode("GitHub OAuth failed: " + ex.getMessage(), StandardCharsets.UTF_8);
            return new RedirectView(targetBaseUrl + "/?auth_error=" + msg);
        }
    }

    private String resolveFrontendBaseUrl() {
        if (configuredFrontendUrl != null && !configuredFrontendUrl.isBlank()) {
            return configuredFrontendUrl.replaceAll("/+$", "");
        }
        ServletWebServerApplicationContext webCtx = webServerContextProvider.getIfAvailable();
        int port = (webCtx != null && webCtx.getWebServer() != null)
                ? webCtx.getWebServer().getPort()
                : 45678;
        return "http://localhost:" + port;
    }
}
