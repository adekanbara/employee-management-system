
package com.adek.ems.repository;

import com.adek.ems.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByUsername(String username);

    Optional<User> findByEmail(String email);

    Optional<User> findByUsernameOrEmail(String username, String email);

    // Check duplicate username when updating an account.
    boolean existsByUsernameAndIdNot(String username, Long id);

    // Check duplicate email when updating an account.
    boolean existsByEmailAndIdNot(String email, Long id);
}
