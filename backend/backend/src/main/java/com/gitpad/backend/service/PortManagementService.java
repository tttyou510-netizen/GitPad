package com.gitpad.backend.service;

import com.gitpad.backend.dto.CommandResult;
import com.gitpad.backend.dto.PortProcess;
import org.springframework.stereotype.Service;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.util.*;

@Service
public class PortManagementService {

    private static final Set<Integer> DEV_PORTS = Set.of(8080, 8081, 3000, 4200, 5173, 8000);

    public List<PortProcess> getActiveDevPorts() {
        List<PortProcess> result = new ArrayList<>();
        try {
            Process process = new ProcessBuilder("netstat", "-ano").start();
            try (BufferedReader reader = new BufferedReader(new InputStreamReader(process.getInputStream()))) {
                String line;
                while ((line = reader.readLine()) != null) {
                    line = line.trim();
                    if (line.startsWith("TCP") && line.contains("LISTENING")) {
                        String[] parts = line.split("\\s+");
                        if (parts.length >= 5) {
                            String localAddress = parts[1];
                            String pid = parts[parts.length - 1];

                            int colon = localAddress.lastIndexOf(':');
                            if (colon != -1) {
                                try {
                                    int port = Integer.parseInt(localAddress.substring(colon + 1));
                                    if (DEV_PORTS.contains(port) && result.stream().noneMatch(p -> p.port() == port)) {
                                        String processName = getProcessNameByPid(pid);
                                        result.add(new PortProcess(port, pid, processName));
                                    }
                                } catch (NumberFormatException ignored) {}
                            }
                        }
                    }
                }
            }
        } catch (Exception ignored) {}
        result.sort(Comparator.comparingInt(PortProcess::port));
        return result;
    }

    public CommandResult killPortProcess(String pid) {
        if (pid == null || pid.isBlank()) {
            return new CommandResult(false, "Process PID is required.");
        }
        try {
            Process process = new ProcessBuilder("taskkill", "/F", "/PID", pid.trim()).start();
            int exitCode = process.waitFor();
            if (exitCode == 0) {
                return new CommandResult(true, "Process " + pid + " killed successfully.");
            } else {
                return new CommandResult(false, "taskkill failed for PID " + pid + " (exit code " + exitCode + ").");
            }
        } catch (Exception e) {
            return new CommandResult(false, "Failed to kill PID " + pid + ": " + e.getMessage());
        }
    }

    private String getProcessNameByPid(String pid) {
        try {
            Process process = new ProcessBuilder("tasklist", "/FI", "PID eq " + pid, "/FO", "CSV", "/NH").start();
            try (BufferedReader reader = new BufferedReader(new InputStreamReader(process.getInputStream()))) {
                String line = reader.readLine();
                if (line != null && line.startsWith("\"")) {
                    String[] parts = line.split(",");
                    if (parts.length > 0) {
                        return parts[0].replaceAll("\"", "").trim();
                    }
                }
            }
        } catch (Exception ignored) {}
        return "Unknown";
    }
}
