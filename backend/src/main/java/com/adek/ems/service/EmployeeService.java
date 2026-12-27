package com.adek.ems.service;

import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;

import com.adek.ems.entity.Employee;
import com.adek.ems.repository.EmployeeRepository;

@Service
public class EmployeeService {

    private final EmployeeRepository employeeRepository;

    // Constructor injection
    public EmployeeService(EmployeeRepository employeeRepository) {
        this.employeeRepository = employeeRepository;
    }

    // Get all employees
    public List<Employee> getAllEmployees() {
        return employeeRepository.findAll();
    }

    // Get employee by ID
    public Optional<Employee> getEmployeeById(Long employeeId) {
        return employeeRepository.findById(employeeId);
    }

    // Create or update employee
    public Employee saveEmployee(Employee employee) {
        return employeeRepository.save(employee);
    }

    // Update employee
    public Optional<Employee> updateEmployee(
            Long employeeId,
            Employee updatedEmployee) {

        return employeeRepository.findById(employeeId)
                .map(existingEmployee -> {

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