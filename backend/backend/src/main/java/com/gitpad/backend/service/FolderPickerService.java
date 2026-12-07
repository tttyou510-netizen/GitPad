package com.gitpad.backend.service;

import org.springframework.stereotype.Service;

import javax.swing.*;
import java.awt.*;
import java.io.File;
import java.util.Optional;
import java.util.concurrent.atomic.AtomicReference;

@Service
public class FolderPickerService {

    public Optional<String> pickFolder(String initialPath) {
        if (GraphicsEnvironment.isHeadless()) {
            throw new IllegalStateException("Desktop GUI is not available in headless mode.");
        }

        AtomicReference<String> selectedPath = new AtomicReference<>();

        try {
            SwingUtilities.invokeAndWait(() -> {
                try {
                    UIManager.setLookAndFeel(UIManager.getSystemLookAndFeelClassName());
                } catch (Exception ignored) {
                }

                JFrame owner = new JFrame();
                owner.setUndecorated(true);
                owner.setAlwaysOnTop(true);
                owner.setSize(1, 1);
                owner.setLocationRelativeTo(null);
                owner.setVisible(true);
                owner.toFront();
                owner.requestFocus();

                try {
                    JFileChooser chooser = new JFileChooser();
                    chooser.setDialogTitle("Select Folder");
                    chooser.setFileSelectionMode(JFileChooser.DIRECTORIES_ONLY);
                    chooser.setAcceptAllFileFilterUsed(false);

                    if (initialPath != null && !initialPath.isBlank()) {
                        File initialDir = new File(initialPath.trim());
                        if (initialDir.exists() && initialDir.isDirectory()) {
                            chooser.setCurrentDirectory(initialDir);
                        }
                    }

                    int result = chooser.showOpenDialog(owner);
                    if (result == JFileChooser.APPROVE_OPTION && chooser.getSelectedFile() != null) {
                        selectedPath.set(chooser.getSelectedFile().getAbsolutePath());
                    }
                } finally {
                    owner.dispose();
                }
            });
        } catch (Exception ex) {
            throw new IllegalStateException("Could not open folder picker: " + ex.getMessage());
        }

        return Optional.ofNullable(selectedPath.get());
    }
}
