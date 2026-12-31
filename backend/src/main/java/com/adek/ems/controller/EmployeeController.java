package com.adek.ems.controller;

import java.net.URI;
import java.util.List;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.adek.ems.entity.Employee;
import com.adek.ems.service.EmployeeService;
import org.springframework.security.core.Authentication;
import com.adek.ems.dto.ManagerEmployeeResponse;

@RestController
@RequestMapping("/api/employees")
public class EmployeeController {

    private final EmployeeService employeeService;

    public EmployeeController(EmployeeService employeeService) {
        this.employeeService = employeeService;
    }

    // Get employees based on the logged-in user's role
@GetMapping
public List<?> getAllEmployees(Authentication authentication) {

    // Managers can only see employees in their own department.
    // Salary information is excluded from the response.
    if (authentication.getAuthorities().stream()
            .anyMatch(authority -> authority.getAuthority().equals("ROLE_MANAGER"))) {

        return employeeService.getEmployeesByManagerDepartment(
                        authentication.getName())
                .stream()
                .map(employee -> new ManagerEmployeeResponse(
                        employee.getEmployeeId(),
                        employee.getFirstName(),
                        employee.getLastName(),
                        employee.getEmail(),
                        employee.getPhoneNumber(),
                        employee.getJobTitle(),
                        employee.getHireDate(),
                        employee.getDepartment()))
                .toList();
    }

    // HR can see all employee information.
    return employeeService.getAllEmployees();
}

    // Get employee by ID
    @GetMapping("/{id}")
    public ResponseEntity<Employee> getEmployeeById(
            @PathVariable Long id) {

        return employeeService.getEmployeeById(id)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    // Create new employee
    @PostMapping
    public ResponseEntity<Employee> createEmployee(
            @Valid @RequestBody Employee employee) {

        Employee savedEmployee = employeeService.saveEmployee(employee);

        URI location = URI.create(
                "/api/employees/" + savedEmployee.getEmployeeId());

        return ResponseEntity.created(location).body(savedEmployee);
    }

    // Update employee
    @PutMapping("/{id}")
    public ResponseEntity<Employee> updateEmployee(
            @PathVariable Long id,
            @Valid @RequestBody Employee employee) {

        return employeeService.updateEmployee(id, employee)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    // Delete employee
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteEmployee(
            @PathVariable Long id) {

        if (employeeService.deleteEmployee(id)) {
            return ResponseEntity.noContent().build();
        }

        return ResponseEntity.notFound().build();
    }
}