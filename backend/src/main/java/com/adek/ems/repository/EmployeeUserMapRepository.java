
package com.adek.ems.repository;

import com.adek.ems.entity.EmployeeUserMap;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface EmployeeUserMapRepository
        extends JpaRepository<EmployeeUserMap, Long> {

    // Find mapping by login account ID.
    Optional<EmployeeUserMap> findByUser_Id(Long userId);

    // Find mapping by employee ID.
    Optional<EmployeeUserMap> findByEmployee_EmployeeId(Long employeeId);

    // Check whether an account is already mapped.
    boolean existsByUser_Id(Long userId);

    // Check whether an employee is already mapped.
    boolean existsByEmployee_EmployeeId(Long employeeId);
}
