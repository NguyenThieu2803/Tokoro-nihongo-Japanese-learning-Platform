package com.jlp_backend.util;

import java.security.SecureRandom;


public class OtpUtil {
    private static final SecureRandom secureRandom = new SecureRandom();

    public static String generateOTP() {
        int otp = secureRandom.nextInt(9000) + 1000;
        return String.valueOf(otp);
    }
}
