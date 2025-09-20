package com.jlp_backend.util;

import com.jlp_backend.dto.SystemHolidayDto;
import com.jlp_backend.enums.CalendarType;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Component
public class DateConverterUtil {
    private static final Logger logger = LoggerFactory.getLogger(DateConverterUtil.class);
    private static final String[] PYTHON_COMMANDS = {"python", "python3", "py"};
    
    public static List<LocalDate> convertToSolarDatesForYears(List<SystemHolidayDto> holidays, List<Integer> years) {
        List<LocalDate> result = new ArrayList<>();
        
        for (Integer year : years) {
            logger.debug("Generating holidays for year: {}", year);
            for (SystemHolidayDto h : holidays) {
                LocalDate date;
                
                if (h.getCalendarType() == CalendarType.SOLAR) {
                    // Already solar
                    date = LocalDate.of(year, h.getMonth(), h.getDay());
                } else {
                    // Convert Lunar to Solar
                    try {
                        date = convertLunarToSolar(year, h.getMonth(), h.getDay());
                    } catch (Exception e) {
                        logger.error("Failed to convert lunar date: {}-{}-{}", year, h.getMonth(), h.getDay(), e);
                        continue;
                    }
                }
                
                result.add(date);
                logger.debug("Added holiday: {} ({})", date, h.getDescription());
            }
        }
        
        return result;
    }

    public static LocalDate convertLunarToSolar(int year, int month, int day) throws Exception {
        Path tempScript = extractPythonScript();
        
        for (String pythonCmd : PYTHON_COMMANDS) {
            try {
                String[] command = {pythonCmd, tempScript.toString(), 
                                   String.valueOf(year), String.valueOf(month), String.valueOf(day)};
                
                ProcessBuilder pb = new ProcessBuilder(command);
                pb.redirectErrorStream(true);
                
                logger.debug("Executing command: {}", String.join(" ", command));
                Process process = pb.start();
                
                BufferedReader reader = new BufferedReader(new InputStreamReader(process.getInputStream()));
                StringBuilder output = new StringBuilder();
                String line;
                while ((line = reader.readLine()) != null) {
                    output.append(line);
                }
                
                int exitCode = process.waitFor();
                if (exitCode == 0 && !output.isEmpty()) {
                    // Parse result from Python (format YYYY-MM-DD)
                    String[] parts = output.toString().trim().split("-");
                    int solarYear = Integer.parseInt(parts[0]);
                    int solarMonth = Integer.parseInt(parts[1]);
                    int solarDay = Integer.parseInt(parts[2]);
                    
                    logger.debug("Converted date: {} {} {} -> {} {} {}", 
                               year, month, day, solarYear, solarMonth, solarDay);
                    return LocalDate.of(solarYear, solarMonth, solarDay);
                }
                logger.warn("Python script execution failed with exit code: {}", exitCode);
                
            } catch (RuntimeException e) {
                logger.warn("Failed to execute with {}: {}", pythonCmd, e.getMessage());
            }
        }
        
        throw new IllegalArgumentException("Error converting lunar date: " + year + "-" + month + "-" + day);
    }
    
    private static Path extractPythonScript() throws IOException {
        // Create temporary file with the Python script content
        Path tempFile = Files.createTempFile("lunar_to_solar_", ".py");
        
        // Try to load from resources first (preferred location)
        try (var inputStream = DateConverterUtil.class.getClassLoader().getResourceAsStream("scripts/lunar_to_solar.py")) {
            if (inputStream != null) {
                Files.copy(inputStream, tempFile, StandardCopyOption.REPLACE_EXISTING);
                tempFile.toFile().deleteOnExit(); // Clean up when JVM exits
                logger.debug("Extracted Python script from resources to: {}", tempFile);
                return tempFile;
            }
        } catch (Exception e) {
            logger.warn("Could not load script from resources: {}", e.getMessage());
        }
        
        // Fallback to the old path
        try {
            ClassPathResource resource = new ClassPathResource("com/jlp_backend/scripts/lunar_to_solar.py");
            Files.copy(resource.getInputStream(), tempFile, StandardCopyOption.REPLACE_EXISTING);
            tempFile.toFile().deleteOnExit();
            logger.debug("Extracted Python script from legacy location to: {}", tempFile);
            return tempFile;
        } catch (Exception e) {
            logger.error("Failed to extract Python script: {}", e.getMessage());
            throw e;
        }
    }
}

