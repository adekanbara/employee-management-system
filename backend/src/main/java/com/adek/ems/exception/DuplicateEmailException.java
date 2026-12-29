package com.adek.ems.exception;

// Custom exception for duplicate employee emails
public class DuplicateEmailException extends RuntimeException {

    public DuplicateEmailException(String message) {
        super(message);
    }
}