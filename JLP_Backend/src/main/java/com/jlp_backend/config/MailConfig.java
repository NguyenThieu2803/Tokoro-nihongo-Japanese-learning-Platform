package com.jlp_backend.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.JavaMailSenderImpl;

import java.util.Properties;

@Configuration
public class MailConfig {
    @Value("${spring.mail.password}")
    private  String password;

    @Value("${spring.mail.username}")
    private  String username;

    @Value("${spring.mail.host}")
    private  String host;

    @Value("${spring.mail.port}")
    private  int port;

    @Bean
    public JavaMailSender javaMailSender() {
        JavaMailSenderImpl mailSender = new JavaMailSenderImpl();
        mailSender.setHost(host); // Gmail SMTP
        mailSender.setPort(port);
        mailSender.setUsername(username); // Thay bằng email của bạn
        mailSender.setPassword(password); // Thay bằng App Password
        Properties props = mailSender.getJavaMailProperties();
        props.put("mail.transport.protocol", "smtp");
        props.put("mail.smtp.auth", "true");
        props.put("mail.smtp.starttls.enable", "true"); // Bật STARTTLS
        props.put("mail.smtp.ssl.trust", "smtp.gmail.com"); // Tránh lỗi SSL
        props.put("mail.debug", "true"); // Debug SMTP
        return mailSender;
    }
}

