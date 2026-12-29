
package com.adek.ems.service;

import com.adek.ems.exception.DuplicateDepartmentException;
import com.adek.ems.entity.Department;
import com.adek.ems.repository.DepartmentRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class DepartmentService {

    private final DepartmentRepository departmentRepository;

    public DepartmentService(DepartmentRepository departmentRepository) {
        this.departmentRepository = departmentRepository;
    }

    public List<Department> getAllDepartments() {
        return departmentRepository.findAll();
    }

    public Department getDepartmentById(Long id) {
        return departmentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Department not found with ID: " + id));
    }

    public Department createDepartment(Department department) {

        if (department.getDepartmentName() == null ||
                department.getDepartmentName().isBlank()) {
            throw new RuntimeException("Department name is required.");
        }

        // Check whether the Department name already exists
        if (departmentRepository.existsByDepartmentNameIgnoreCase(
                department.getDepartmentName().trim())) {

            // Throw a specific exception for duplicate Department names
            throw new DuplicateDepartmentException(
                    "Department name already exists.");
        }

        department.setDepartmentName(department.getDepartmentName().trim());

        return departmentRepository.save(department);
    }

    // Update an existing Department
    public Department updateDepartment(Long id, Department updatedDepartment) {

        // Find the existing Department
        Department existingDepartment = getDepartmentById(id);

        // Validate Department name
        if (updatedDepartment.getDepartmentName() == null ||
                updatedDepartment.getDepartmentName().isBlank()) {
            throw new RuntimeException("Department name is required.");
        }

        // Remove unnecessary spaces
        String newName = updatedDepartment.getDepartmentName().trim();

        // Check whether another Department already uses this name
        departmentRepository.findByDepartmentNameIgnoreCase(newName)
                .ifPresent(department -> {
                    if (!department.getDepartmentId().equals(id)) {
                        throw new DuplicateDepartmentException(
                                "Department name already exists.");
                    }
                });

        // Update Department information
        existingDepartment.setDepartmentName(newName);
        existingDepartment.setDescription(updatedDepartment.getDescription());

        // Save updated Department to database
        return departmentRepository.save(existingDepartment);
    }

    public void deleteDepartment(Long id) {
        Department department = getDepartmentById(id);
        departmentRepository.delete(department);
    }
}
