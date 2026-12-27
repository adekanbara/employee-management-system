
package com.adek.ems.security;

import com.adek.ems.entity.User;
import com.adek.ems.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class AdminUserInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${EMS_ADMIN_USERNAME:admin}")
    private String username;

    @Value("${EMS_ADMIN_EMAIL:admin@ems.local}")
    private String email;

    @Value("${EMS_ADMIN_PASSWORD:}")
    private String password;

    public AdminUserInitializer(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {

        // Check database first
        if (userRepository.findByUsername(username).isPresent()) {
            System.out.println("Admin user already exists.");
            return;
        }

        // Require password only when creating a new admin
        if (password.isBlank()) {
            System.out.println(
                    "Admin account creation skipped: password is not configured."
            );
            return;
        }

        User user = new User();
        user.setUsername(username);
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(password));
        user.setRole("HR");

        userRepository.save(user);

        System.out.println("Initial HR account created successfully.");
    }
}
