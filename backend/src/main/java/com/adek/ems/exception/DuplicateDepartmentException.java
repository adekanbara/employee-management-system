
package com.adek.ems.exception;

// Custom exception for duplicate Department names
public class DuplicateDepartmentException extends RuntimeException {

    public DuplicateDepartmentException(String message) {
        super(message);
    }
}
