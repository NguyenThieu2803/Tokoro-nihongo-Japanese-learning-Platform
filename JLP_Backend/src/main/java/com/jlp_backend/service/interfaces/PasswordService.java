package com.jlp_backend.service.interfaces;

public interface PasswordService {
    void changePassword(String oldPassword, String newPassword,String userId);
    void resetPassword(String email, String newPassword);
}
