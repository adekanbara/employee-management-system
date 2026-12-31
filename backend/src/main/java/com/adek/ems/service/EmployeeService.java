package com.adek.ems.service;

import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;

import com.adek.ems.entity.Employee;
import com.adek.ems.exception.DuplicateEmailException;
import com.adek.ems.repository.EmployeeRepository;
import com.adek.ems.repository.EmployeeUserMapRepository;
import com.adek.ems.repository.UserRepository;

@Service
public class EmployeeService {

        private final EmployeeRepository employeeRepository;
        private final EmployeeUserMapRepository employeeUserMapRepository;
        private final UserRepository userRepository;

        // Constructor injection for all required repositories
        public EmployeeService(
                        EmployeeRepository employeeRepository,
                        EmployeeUserMapRepository employeeUserMapRepository,
                        UserRepository userRepository) {
                this.employeeRepository = employeeRepository;
                this.employeeUserMapRepository = employeeUserMapRepository;
                this.userRepository = userRepository;
        }

        // Get all employees
        public List<Employee> getAllEmployees() {
                return employeeRepository.findAll();
        }

        // Get employees from the manager's own department
        public List<Employee> getEmployeesByManagerDepartment(String username) {

                // Find the manager's login account
                var user = userRepository.findByUsername(username)
                                .orElseThrow(() -> new IllegalArgumentException(
                                                "Manager account not found."));

                // Find the employee linked to the manager account
                var mapping = employeeUserMapRepository.findByUser_Id(user.getId())
                                .orElseThrow(() -> new IllegalArgumentException(
                                                "Manager account is not linked to an employee."));

                // Get the manager's department
                String department = mapping.getEmployee().getDepartment();

                // Find employees in the same department
                return employeeRepository.findByDepartment(department);
        }

        // Get employee by ID
        public Optional<Employee> getEmployeeById(Long employeeId) {
                return employeeRepository.findById(employeeId);
        }

        // Create or update employee
        public Employee saveEmployee(Employee employee) {

                if (employeeRepository.existsByEmail(employee.getEmail())) {
                        throw new DuplicateEmailException(
                                        "Email address is already registered.");
                }

                return employeeRepository.save(employee);
        }

        // Update employee
        public Optional<Employee> updateEmployee(
                        Long employeeId,
                        Employee updatedEmployee) {

                // Check whether the email is already used by another employee
                if (employeeRepository.existsByEmailAndEmployeeIdNot(
                                updatedEmployee.getEmail(), employeeId)) {

                        // Throw a specific exception for duplicate email addresses
                        throw new DuplicateEmailException(
                                        "Email address is already registered.");
                }

                // Find the existing employee by ID
                return employeeRepository.findById(employeeId)
                                .map(existingEmployee -> {

                                        // Update employee information
                                        existingEmployee.setFirstName(
                                                        updatedEmployee.getFirstName());

                                        existingEmployee.setLastName(
                                                        updatedEmployee.getLastName());

                                        existingEmployee.setEmail(
                                                        updatedEmployee.getEmail());

                                        existingEmployee.setPhoneNumber(
                                                        updatedEmployee.getPhoneNumber());

                                        existingEmployee.setJobTitle(
                                                        updatedEmployee.getJobTitle());

                                        existingEmployee.setSalary(
                                                        updatedEmployee.getSalary());

                                        existingEmployee.setHireDate(
                                                        updatedEmployee.getHireDate());

                                        existingEmployee.setDepartment(
                                                        updatedEmployee.getDepartment());

                                        // Save updated employee information
                                        return employeeRepository.save(existingEmployee);
                                });
        }

        // Delete employee by ID
        public boolean deleteEmployee(Long employeeId) {

                if (!employeeRepository.existsById(employeeId)) {
                        return false;
                }

                employeeRepository.deleteById(employeeId);
                return true;
        }
}