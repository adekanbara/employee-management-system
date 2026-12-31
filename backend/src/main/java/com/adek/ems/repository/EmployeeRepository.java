package com.adek.ems.repository;

import com.adek.ems.entity.Employee;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface EmployeeRepository extends JpaRepository<Employee, Long> {

    boolean existsByEmail(String email);

    boolean existsByEmailAndEmployeeIdNot(String email, Long employeeId);

    // Find employees by department
    List<Employee> findByDepartment(String department);
}