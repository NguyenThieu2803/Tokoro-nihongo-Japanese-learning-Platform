package com.jlp_backend.config;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class CloudinaryForumConfig {
    @Value("${cloudinary2.cloud-name2}")
    private String cloudName2;

    @Value("${cloudinary2.api-key2}")
    private String apiKey2;

    @Value("${cloudinary2.api-secret2}")
    private String apiSecret2;

    @Bean(name = "cloudinary2")
    public Cloudinary cloudinary2() {
        return new Cloudinary(ObjectUtils.asMap(
                "cloud_name", cloudName2,
                "api_key", apiKey2,
                "api_secret", apiSecret2));
    }
}