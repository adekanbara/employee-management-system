
package com.adek.ems.dto;

// Data required when HR resets a user's password.
public class ResetPasswordRequest {

    private String newPassword;

    public String getNewPassword() {
        return newPassword;
    }

    public void setNewPassword(String newPassword) {
        this.newPassword = newPassword;
    }
}
