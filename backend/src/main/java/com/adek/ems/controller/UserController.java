
package com.adek.ems.controller;

import com.adek.ems.dto.UpdateUserRequest;
import com.adek.ems.dto.ResetPasswordRequest;
import com.adek.ems.dto.UserOptionResponse;
import com.adek.ems.service.UserService;
import com.adek.ems.dto.CreateUserRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    // Inject UserService.
    public UserController(UserService userService) {
        this.userService = userService;
    }

    // Retrieve safe user account information.
    @GetMapping
    public ResponseEntity<List<UserOptionResponse>> getAllUsers() {
        return ResponseEntity.ok(userService.getAllUserOptions());
    }

    // Create a new login account.
    @PostMapping
    public ResponseEntity<UserOptionResponse> createUser(
            @RequestBody CreateUserRequest request) {
        UserOptionResponse user = userService.createUser(request);
        return ResponseEntity.status(201).body(user);
    }

    // Update an existing user account.
    @PutMapping("/{id}")
    public ResponseEntity<UserOptionResponse> updateUser(
            @PathVariable Long id,
            @RequestBody UpdateUserRequest request) {
        return ResponseEntity.ok(userService.updateUser(id, request));
    }

    // Reset an existing user's password.
    @PutMapping("/{id}/reset-password")
    public ResponseEntity<Void> resetPassword(
            @PathVariable Long id,
            @RequestBody ResetPasswordRequest request) {
        userService.resetPassword(id, request);
        return ResponseEntity.noContent().build();
    }

    // Deactivate a user account without deleting its data.
    @PutMapping("/{id}/deactivate")
    public ResponseEntity<Void> deactivateUser(@PathVariable Long id) {
        userService.deactivateUser(id);
        return ResponseEntity.noContent().build();
    }

    // Reactivate a previously deactivated user account.
    @PutMapping("/{id}/activate")
    public ResponseEntity<Void> activateUser(@PathVariable Long id) {
        userService.activateUser(id);
        return ResponseEntity.noContent().build();
    }
}
