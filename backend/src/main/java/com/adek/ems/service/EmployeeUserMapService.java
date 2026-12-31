
package com.adek.ems.service;

import com.adek.ems.dto.EmployeeUserMapResponse;
import com.adek.ems.entity.Employee;
import com.adek.ems.entity.EmployeeUserMap;
import com.adek.ems.entity.User;
import com.adek.ems.repository.EmployeeUserMapRepository;
import com.adek.ems.repository.EmployeeRepository;
import com.adek.ems.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Service
public class EmployeeUserMapService {

    private final EmployeeUserMapRepository mappingRepository;
    private final EmployeeRepository employeeRepository;
    private final UserRepository userRepository;

    public EmployeeUserMapService(
            EmployeeUserMapRepository mappingRepository,
            EmployeeRepository employeeRepository,
            UserRepository userRepository) {

        this.mappingRepository = mappingRepository;
        this.employeeRepository = employeeRepository;
        this.userRepository = userRepository;
    }

    // Link an existing login account to an existing employee.
    @Transactional
    public EmployeeUserMapResponse createMapping(
            Long userId,
            Long employeeId,
            String createdByUsername) {

        if (mappingRepository.existsByUser_Id(userId)) {
            throw new IllegalArgumentException(
                    "This user account is already linked to an employee.");
        }

        if (mappingRepository.existsByEmployee_EmployeeId(employeeId)) {
            throw new IllegalArgumentException(
                    "This employee already has a linked user account.");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "User account not found."));

        Employee employee = employeeRepository.findById(employeeId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Employee not found."));

        User createdBy = userRepository.findByUsername(createdByUsername)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Creator account not found."));

        EmployeeUserMap mapping = new EmployeeUserMap();
        mapping.setUser(user);
        mapping.setEmployee(employee);
        mapping.setCreatedBy(createdBy);

        EmployeeUserMap saved = mappingRepository.save(mapping);

        return new EmployeeUserMapResponse(
                saved.getMapId(),
                user.getId(),
                user.getUsername(),
                employee.getEmployeeId(),
                saved.getCreatedAt(),
                createdBy.getId(),
                createdBy.getUsername());
    }

    // Retrieve all employee-user mappings.
    @Transactional(readOnly = true)
    public List<EmployeeUserMapResponse> getAllMappings() {

        List<EmployeeUserMap> mappings = mappingRepository.findAll();
        List<EmployeeUserMapResponse> responses = new ArrayList<>();

        for (EmployeeUserMap mapping : mappings) {

            User user = mapping.getUser();
            Employee employee = mapping.getEmployee();
            User createdBy = mapping.getCreatedBy();

            responses.add(new EmployeeUserMapResponse(
                    mapping.getMapId(),
                    user.getId(),
                    user.getUsername(),
                    employee.getEmployeeId(),
                    mapping.getCreatedAt(),
                    createdBy != null ? createdBy.getId() : null,
                    createdBy != null ? createdBy.getUsername() : null));
        }

        return responses;
    }

    // Delete a mapping without deleting the user or employee.
    @Transactional
    public void deleteMapping(Long mapId) {

        EmployeeUserMap mapping = mappingRepository.findById(mapId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Employee-user mapping not found."));

        mappingRepository.delete(mapping);
    }

}
