package com.jlp_backend.scheduler;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.util.ResourceUtils;

import java.io.BufferedReader;
import java.io.File;
import java.io.InputStreamReader;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;

@Component
public class NewsScraperRunner {

    @Value("${spring.config.location:classpath:application.yml}")
    private String configLocation;

    // Run daily at 4:00 AM
    @Scheduled(cron = "0 10 10 * * *")
    public void runNewsScraperScript() {
        try {
            // Extract the script to a temporary file
            Path tempScript = extractPythonScript("scripts/scrape_and_furigana.py");

            // Find the application.yml location
            String ymlPath = extractConfigFile();

            String[] pythonCommands = {"python", "python3", "py"};
            boolean executed = false;

            for (String pythonCmd : pythonCommands) {
                try {
                    ProcessBuilder pb = new ProcessBuilder(pythonCmd, tempScript.toString(), "--config", ymlPath);
                    pb.redirectErrorStream(true);
                    Process process = pb.start();

                    // Print log to console
                    BufferedReader reader = new BufferedReader(new InputStreamReader(process.getInputStream()));
                    String line;
                    System.out.println("[Scraper] Script started...");
                    while ((line = reader.readLine()) != null) {
                        System.out.println("[Scraper] " + line);
                    }

                    int exitCode = process.waitFor();
                    System.out.println("[Scraper] Script finished with exit code: " + exitCode);
                    executed = true;
                    break;
                } catch (Exception e) {
                    System.out.println("[Scraper] Failed to execute with command " + pythonCmd + ": " + e.getMessage());
                }
            }

            if (!executed) {
                throw new RuntimeException("[Scraper] No Python interpreter found to run the script");
            }
        } catch (Exception e) {
            System.err.println("[Scraper] Error while running the script: " + e.getMessage());
            e.printStackTrace();
        }
    }

    private Path extractPythonScript(String scriptName) throws Exception {
        Path tempFile = Files.createTempFile("news_scraper_", ".py");
        try (var inputStream = getClass().getClassLoader().getResourceAsStream(scriptName)) {
            if (inputStream == null) {
                throw new RuntimeException("Script not found: " + scriptName);
            }
            Files.copy(inputStream, tempFile, StandardCopyOption.REPLACE_EXISTING);
        }
        tempFile.toFile().deleteOnExit();
        System.out.println("[Scraper] Script extracted to: " + tempFile);
        return tempFile;
    }

    private String extractConfigFile() throws Exception {
        // Try to locate application.yml
        File configFile;
        if (configLocation.startsWith("classpath:")) {
            String resourcePath = configLocation.substring("classpath:".length());
            configFile = ResourceUtils.getFile("classpath:" + resourcePath);
        } else {
            configFile = new File(configLocation);
        }

        if (!configFile.exists()) {
            // If not found, create a temp file with the content of application.yml
            Path tempConfig = Files.createTempFile("application_", ".yml");
            try (var inputStream = getClass().getClassLoader().getResourceAsStream("application.yml")) {
                if (inputStream == null) {
                    throw new RuntimeException("application.yml configuration file not found");
                }
                Files.copy(inputStream, tempConfig, StandardCopyOption.REPLACE_EXISTING);
            }
            tempConfig.toFile().deleteOnExit();
            System.out.println("[Scraper] Configuration file extracted to: " + tempConfig);
            return tempConfig.toString();
        }

        return configFile.getAbsolutePath();
    }
}
