package com.adek.ems.dto;

import java.time.LocalDate;

// Response khusus Manager, tanpa informasi gaji.
public record ManagerEmployeeResponse(
        Long employeeId,
        String firstName,
        String lastName,
        String email,
        String phoneNumber,
        String jobTitle,
        LocalDate hireDate,
        String department) {
}