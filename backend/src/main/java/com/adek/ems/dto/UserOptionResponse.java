
package com.adek.ems.dto;

// Safe user account information for frontend.
// Password and password hash are intentionally excluded.
public class UserOptionResponse {

    private Long id;
    private String username;
    private String email;
    private String role;
    private boolean isActive;

    public UserOptionResponse(
            Long id,
            String username,
            String email,
            String role,
            boolean isActive) {

        this.id = id;
        this.username = username;
        this.email = email;
        this.role = role;
        this.isActive = isActive;
    }

    public Long getId() {
        return id;
    }

    public String getUsername() {
        return username;
    }

    public String getEmail() {
        return email;
    }

    public String getRole() {
        return role;
    }

    public boolean isActive() {
        return isActive;
    }
}
