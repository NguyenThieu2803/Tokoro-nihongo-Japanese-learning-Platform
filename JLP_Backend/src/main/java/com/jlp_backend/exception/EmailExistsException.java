package com.jlp_backend.exception;

// Email exists exception
public class EmailExistsException extends RuntimeException {
    public EmailExistsException(String message) {
        super(message);
    }
}
