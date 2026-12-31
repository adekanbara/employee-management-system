
package com.adek.ems.dto;

import java.time.LocalDateTime;

public class EmployeeUserMapResponse {

    private Long mapId;
    private Long userId;
    private String username;
    private Long employeeId;
    private LocalDateTime createdAt;
    private Long createdById;
    private String createdByUsername;

    public EmployeeUserMapResponse(
            Long mapId,
            Long userId,
            String username,
            Long employeeId,
            LocalDateTime createdAt,
            Long createdById,
            String createdByUsername) {

        this.mapId = mapId;
        this.userId = userId;
        this.username = username;
        this.employeeId = employeeId;
        this.createdAt = createdAt;
        this.createdById = createdById;
        this.createdByUsername = createdByUsername;
    }

    public Long getMapId() {
        return mapId;
    }

    public Long getUserId() {
        return userId;
    }

    public String getUsername() {
        return username;
    }

    public Long getEmployeeId() {
        return employeeId;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public Long getCreatedById() {
        return createdById;
    }

    public String getCreatedByUsername() {
        return createdByUsername;
    }
}
