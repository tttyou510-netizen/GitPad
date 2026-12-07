package com.gitpad.backend;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.boot.web.server.servlet.context.ServletWebServerApplicationContext;
import org.springframework.context.event.EventListener;

import java.awt.Desktop;
import java.net.URI;

@Slf4j
@SpringBootApplication
public class BackendApplication {

    private final ObjectProvider<ServletWebServerApplicationContext> webServerContextProvider;

    @Value("${gitpad.auto-open-browser:true}")
    private boolean autoOpenBrowser;

    public BackendApplication(ObjectProvider<ServletWebServerApplicationContext> webServerContextProvider) {
        this.webServerContextProvider = webServerContextProvider;
    }

    public static void main(String[] args) {
        System.setProperty("java.awt.headless", "false");
        SpringApplication.run(BackendApplication.class, args);
    }

    @EventListener(ApplicationReadyEvent.class)
    public void openBrowserOnStartup() {
        if (!autoOpenBrowser) {
            return;
        }
        ServletWebServerApplicationContext webCtx = webServerContextProvider.getIfAvailable();
        if (webCtx == null || webCtx.getWebServer() == null) {
            return;
        }

        int port = webCtx.getWebServer().getPort();
        String url = "http://localhost:" + port;
        log.info("GitPad is running at {}", url);

        try {
            if (Desktop.isDesktopSupported() && Desktop.getDesktop().isSupported(Desktop.Action.BROWSE)) {
                Desktop.getDesktop().browse(URI.create(url));
                return;
            }
        } catch (Exception ex) {
            log.debug("Desktop.browse failed, trying OS fallback: {}", ex.getMessage());
        }

        try {
            String os = System.getProperty("os.name", "").toLowerCase();
            if (os.contains("win")) {
                new ProcessBuilder("rundll32", "url.dll,FileProtocolHandler", url).start();
            }
        } catch (Exception ex) {
            log.warn("Could not auto-open browser for {}: {}", url, ex.getMessage());
        }
    }
}
