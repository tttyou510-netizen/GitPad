package com.gitpad.backend.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.web.server.WebServerFactoryCustomizer;
import org.springframework.boot.web.server.servlet.ConfigurableServletWebServerFactory;
import org.springframework.context.annotation.Configuration;

import java.io.IOException;
import java.net.ServerSocket;

@Configuration
public class PortFallbackConfig implements WebServerFactoryCustomizer<ConfigurableServletWebServerFactory> {

    @Value("${server.port:45678}")
    private int preferredPort;

    @Override
    public void customize(ConfigurableServletWebServerFactory factory) {
        if (preferredPort <= 0) {
            return;
        }
        if (isPortAvailable(preferredPort)) {
            factory.setPort(preferredPort);
        } else {
            // Fall back to any free ephemeral port when preferred port is occupied
            factory.setPort(0);
        }
    }

    private boolean isPortAvailable(int port) {
        try (ServerSocket socket = new ServerSocket(port)) {
            socket.setReuseAddress(true);
            return true;
        } catch (IOException ex) {
            return false;
        }
    }
}
