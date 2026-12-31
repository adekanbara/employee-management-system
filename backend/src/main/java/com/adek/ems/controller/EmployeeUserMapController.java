
package com.adek.ems.controller;

import com.adek.ems.dto.EmployeeUserMapResponse;
import com.adek.ems.service.EmployeeUserMapService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/employee-user-maps")
public class EmployeeUserMapController {

    private final EmployeeUserMapService mappingService;

    public EmployeeUserMapController(EmployeeUserMapService mappingService) {
        this.mappingService = mappingService;
    }

    // Retrieve all employee-user mappings.
    @GetMapping
    public ResponseEntity<List<EmployeeUserMapResponse>> getAllMappings() {

        List<EmployeeUserMapResponse> mappings = mappingService.getAllMappings();

        return ResponseEntity.ok(mappings);
    }

    // Create a mapping using the authenticated user's identity.
    @PostMapping
    public ResponseEntity<EmployeeUserMapResponse> createMapping(
            @RequestParam Long userId,
            @RequestParam Long employeeId,
            Authentication authentication) {

        EmployeeUserMapResponse mapping = mappingService.createMapping(
                userId,
                employeeId,
                authentication.getName());

        return ResponseEntity.status(HttpStatus.CREATED).body(mapping);
    }

    // Delete a mapping without deleting the user or employee.
    @DeleteMapping("/{mapId}")
    public ResponseEntity<Void> deleteMapping(
            @PathVariable Long mapId) {

        mappingService.deleteMapping(mapId);

        return ResponseEntity.noContent().build();
    }
}
