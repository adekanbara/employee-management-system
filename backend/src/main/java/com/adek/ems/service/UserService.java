
package com.adek.ems.service;

import com.adek.ems.dto.CreateUserRequest;
import com.adek.ems.dto.UserOptionResponse;
import com.adek.ems.entity.User;
import com.adek.ems.repository.UserRepository;
import com.adek.ems.dto.UpdateUserRequest;
import com.adek.ems.dto.ResetPasswordRequest;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    // Inject repository and password encoder.
    public UserService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // Retrieve safe account information for User Mapping.
    @Transactional(readOnly = true)
    public List<UserOptionResponse> getAllUserOptions() {

        return userRepository.findAll()
                .stream()
                .map(user -> new UserOptionResponse(
                        user.getId(),
                        user.getUsername(),
                        user.getEmail(),
                        user.getRole(),
                        user.isActive()))
                .toList();
    }

    // Create a new login account.
    @Transactional
    public UserOptionResponse createUser(CreateUserRequest request) {

        // Validate required fields.
        if (request.getUsername() == null
                || request.getUsername().isBlank()
                || request.getEmail() == null
                || request.getEmail().isBlank()
                || request.getPassword() == null
                || request.getPassword().length() < 8) {
            throw new IllegalArgumentException(
                    "Username, email, and password are required. Password must contain at least 8 characters.");
        }

        // Prevent duplicate username and email.
        if (userRepository.findByUsername(request.getUsername().trim()).isPresent()) {
            throw new IllegalArgumentException("Username is already registered.");
        }

        if (userRepository.findByEmail(request.getEmail().trim()).isPresent()) {
            throw new IllegalArgumentException("Email is already registered.");
        }

        // Allow only supported non-HR roles.
        String role = request.getRole();

        if (role == null || role.isBlank()) {
            role = "EMPLOYEE";
        } else {
            role = role.trim().toUpperCase();
        }

        if (!role.equals("EMPLOYEE") && !role.equals("MANAGER")) {
            throw new IllegalArgumentException("Invalid role.");
        }

        // Save account with an encrypted password.
        User user = new User();
        user.setUsername(request.getUsername().trim());
        user.setEmail(request.getEmail().trim());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(role);

        User savedUser = userRepository.save(user);

        // Return safe account information without password.
        return new UserOptionResponse(
                savedUser.getId(),
                savedUser.getUsername(),
                savedUser.getEmail(),
                savedUser.getRole(),
                savedUser.isActive());
    }

    // Update an existing user account.
    @Transactional
    public UserOptionResponse updateUser(Long id, UpdateUserRequest request) {

        User user = userRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("User account not found."));

        if (request.getUsername() == null || request.getUsername().isBlank()
                || request.getEmail() == null || request.getEmail().isBlank()) {
            throw new IllegalArgumentException("Username and email are required.");
        }

        String username = request.getUsername().trim();
        String email = request.getEmail().trim();

        // Prevent duplicate username and email.
        if (userRepository.existsByUsernameAndIdNot(username, id)) {
            throw new IllegalArgumentException("Username is already registered.");
        }

        if (userRepository.existsByEmailAndIdNot(email, id)) {
            throw new IllegalArgumentException("Email is already registered.");
        }

        // Protect the HR role from being changed through this feature.
        if ("HR".equals(user.getRole())) {
            throw new IllegalArgumentException("HR account role cannot be changed here.");
        }

        String role = request.getRole();

        if (role == null || role.isBlank()) {
            throw new IllegalArgumentException("Role is required.");
        }

        role = role.trim().toUpperCase();

        if (!role.equals("EMPLOYEE") && !role.equals("MANAGER")) {
            throw new IllegalArgumentException("Invalid role.");
        }

        user.setUsername(username);
        user.setEmail(email);
        user.setRole(role);

        User updatedUser = userRepository.save(user);

        return new UserOptionResponse(
                updatedUser.getId(),
                updatedUser.getUsername(),
                updatedUser.getEmail(),
                updatedUser.getRole(),
                updatedUser.isActive());
    }

    // Reset an existing user's password.
    @Transactional
    public void resetPassword(Long id, ResetPasswordRequest request) {

        User user = userRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("User account not found."));

        if (request.getNewPassword() == null
                || request.getNewPassword().length() < 8) {
            throw new IllegalArgumentException(
                    "New password must contain at least 8 characters.");
        }

        // Always encrypt the new password before saving.
        user.setPassword(passwordEncoder.encode(request.getNewPassword()));

        userRepository.save(user);
    }

    // Deactivate an existing user account.
    @Transactional
    public void deactivateUser(Long id) {

        User user = userRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("User account not found."));

        // Protect HR accounts from deactivation.
        if ("HR".equals(user.getRole())) {
            throw new IllegalArgumentException(
                    "HR account cannot be deactivated.");
        }

        user.setActive(false);
        userRepository.save(user);
    }

    // Reactivate an existing user account.
    @Transactional
    public void activateUser(Long id) {

        User user = userRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("User account not found."));

        // Protect HR accounts from status changes.
        if ("HR".equals(user.getRole())) {
            throw new IllegalArgumentException(
                    "HR account status cannot be changed here.");
        }

        user.setActive(true);
        userRepository.save(user);
    }
}
