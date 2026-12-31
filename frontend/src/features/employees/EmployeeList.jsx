import { useState, useEffect, useRef } from "react";
function EmployeeList({
  userRole,
  employees,
  departments,
  filteredEmployees,
  loadingEmployees,
  searchTerm,
  setSearchTerm,
  showEmployeeForm,
  setShowEmployeeForm,
  savingEmployee,
  savingEdit,
  newEmployee,
  setNewEmployee,
  editingEmployeeId,
  setEditingEmployeeId,
  handleEmployeeChange,
  handleAddEmployee,
  handleUpdateEmployee,
  handleEditClick,
  handleDeleteEmployee,
  deletingEmployeeId,
  formatSalary,
  INITIAL_EMPLOYEE,
}) {
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);
  const employeeFormRef = useRef(null);
  // Only HR can manage employee records
  const canManageEmployees = userRole === "HR";
  useEffect(() => {
    if (editingEmployeeId && showEmployeeForm) {
      employeeFormRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }, [editingEmployeeId, showEmployeeForm]);
  const totalPages = Math.ceil(filteredEmployees.length / itemsPerPage);

  const startIndex = (currentPage - 1) * itemsPerPage;

  const paginatedEmployees = filteredEmployees.slice(
    startIndex,
    startIndex + itemsPerPage,
  );

  // Reset to first page when searching
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);
  // Reset to first page when employee data changes
  useEffect(() => {
    setCurrentPage(1);
  }, [employees.length]);

  // Keep current page valid when data changes
  useEffect(() => {
    if (totalPages > 0 && currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [totalPages, currentPage]);
  return (
    <div id="employees" className="card border-0 shadow-sm mt-4 p-4">
      {/* Employee List Header: title left, button right */}
      <div className="d-flex justify-content-between align-items-center mb-4 gap-3 flex-nowrap">
        {/* Employee title on the left */}
        <h5 className="fw-bold mb-0">Employee List</h5>

        {/* Add Employee button on the right */}
        {canManageEmployees && (
          <button
            type="button"
            className="btn btn-primary flex-shrink-0"
            disabled={deletingEmployeeId !== null}
            onClick={() => {
              // Close the Add form if it is already open
              if (showEmployeeForm && !editingEmployeeId) {
                setShowEmployeeForm(false);
              } else {
                // Reset search and form before opening Add Employee
                setSearchTerm("");
                setEditingEmployeeId(null);
                setNewEmployee(INITIAL_EMPLOYEE);
                setShowEmployeeForm(true);
              }
            }}
          >
            <i className="bi bi-plus-lg me-2"></i>
            {/* Change button text based on form state */}
            {showEmployeeForm && !editingEmployeeId
              ? "Close Form"
              : "Add Employee"}
          </button>
        )}
      </div>

      {/* Employee Search - hide when Add/Edit form is open */}
      {!showEmployeeForm && (
        <div className="row mb-4">
          <div className="col-md-6">
            <label className="form-label fw-semibold">Search Employee</label>

            <div className="input-group">
              {/* Search icon */}
              <span className="input-group-text">
                <i className="bi bi-search"></i>
              </span>

              {/* Employee search input */}
              <input
                type="text"
                className="form-control"
                placeholder="Search employee..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />

              {/* Clear search button */}
              {searchTerm && (
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => setSearchTerm("")}
                >
                  Clear
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Employee form card */}
      {canManageEmployees && showEmployeeForm && (
        <div ref={employeeFormRef} className="card border bg-light p-4 mb-4">
          <h5 className="fw-bold mb-1">
            {editingEmployeeId ? "Edit Employee" : "Add New Employee"}
          </h5>

          <p className="text-secondary mb-4">
            {editingEmployeeId
              ? "Update the employee information below."
              : "Enter the employee information below."}
          </p>

          <form
            onSubmit={
              editingEmployeeId ? handleUpdateEmployee : handleAddEmployee
            }
          >
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label">First Name *</label>
                <input
                  type="text"
                  name="firstName"
                  className="form-control"
                  value={newEmployee.firstName}
                  onChange={handleEmployeeChange}
                  maxLength="50"
                  required
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">Last Name *</label>
                <input
                  type="text"
                  name="lastName"
                  className="form-control"
                  value={newEmployee.lastName}
                  onChange={handleEmployeeChange}
                  maxLength="50"
                  required
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">Email *</label>
                <input
                  type="email"
                  name="email"
                  className="form-control"
                  value={newEmployee.email}
                  onChange={handleEmployeeChange}
                  maxLength="100"
                  required
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">Phone Number *</label>
                <input
                  type="tel"
                  name="phoneNumber"
                  className="form-control"
                  value={newEmployee.phoneNumber}
                  onChange={(e) => {
                    const value = e.target.value.replace(/[^0-9+()-]/g, "");
                    handleEmployeeChange({
                      target: {
                        name: "phoneNumber",
                        value,
                      },
                    });
                  }}
                  maxLength="20"
                  required
                />
              </div>

              {/* Job Title input with validation */}
              <div className="col-md-6">
                <label className="form-label">Job Title *</label>
                <input
                  type="text"
                  name="jobTitle"
                  className="form-control"
                  value={newEmployee.jobTitle}
                  onChange={handleEmployeeChange}
                  minLength="2"
                  maxLength="100"
                  pattern=".*\S.*"
                  title="Job Title must contain at least 2 characters."
                  required
                />
              </div>

              {/* Department dropdown populated from database */}
              <div className="col-md-6">
                <label className="form-label">Department *</label>

                <select
                  name="department"
                  className="form-select"
                  value={newEmployee.department}
                  onChange={handleEmployeeChange}
                  required
                >
                  <option value="">Select Department</option>

                  {departments.map((department) => (
                    <option
                      key={department.departmentId}
                      value={department.departmentName}
                    >
                      {department.departmentName}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-md-6">
                <label className="form-label">Salary *</label>
                <input
                  type="number"
                  name="salary"
                  className="form-control"
                  value={newEmployee.salary}
                  onChange={handleEmployeeChange}
                  min="0.01"
                  step="0.01"
                  required
                />
                <small className="text-secondary">
                  Salary must be greater than 0.
                </small>
              </div>

              <div className="col-md-6">
                <label className="form-label">Hire Date *</label>
                <input
                  type="date"
                  name="hireDate"
                  className="form-control"
                  value={newEmployee.hireDate}
                  onChange={handleEmployeeChange}
                  required
                />
              </div>
            </div>

            {/* Employee form action buttons */}
            <div className="d-flex gap-2 mt-4 flex-wrap">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={savingEmployee || savingEdit}
              >
                {savingEmployee || savingEdit ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2"></span>
                    Saving...
                  </>
                ) : (
                  <>
                    <i className="bi bi-check-lg me-2"></i>
                    {editingEmployeeId ? "Update Employee" : "Save Employee"}
                  </>
                )}
              </button>

              {/* Cancel employee form */}
              <button
                type="button"
                className="btn btn-outline-secondary"
                disabled={savingEmployee || savingEdit}
                onClick={() => {
                  setShowEmployeeForm(false);
                  setEditingEmployeeId(null);
                  setNewEmployee(INITIAL_EMPLOYEE);
                }}
              >
                <i className="bi bi-x-lg me-2"></i>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {loadingEmployees ? (
        <p>Loading employees...</p>
      ) : (
        <div className="table-responsive">
          {/* Employee data table */}
          <table className="table table-hover align-middle mb-0">
            {/* Employee table header */}
            <thead className="table-light">
              <tr>
                <th className="text-center" style={{ width: "55px" }}>
                  No.
                </th>
                {/* Employee ID column */}
                <th className="text-nowrap">ID</th>
                {/* Employee name and job title columns */}
                <th className="text-nowrap">Name</th>
                <th className="text-nowrap">Job Title</th>
                {/* Employee email column */}
                <th className="text-nowrap">Email</th>
                {/* Employee phone number column */}
                <th className="text-nowrap">Phone Number</th>
                {/* Salary and hire date columns */}
                {/* Only HR can view employee salary */}
                {canManageEmployees && <th className="text-nowrap">Salary</th>}

                {/* Employee department column */}
                <th className="text-nowrap">Department</th>

                {/* Employee hire date column */}
                <th className="text-nowrap">Hire Date</th>
                {/* Employee action column */}
                {canManageEmployees && (
                  <th className="text-center text-nowrap">Actions</th>
                )}
              </tr>
            </thead>

            <tbody>
              {filteredEmployees.length === 0 ? (
                <tr>
                  {/* Empty employee table message */}
                  <td
                    colSpan={canManageEmployees ? 10 : 8}
                    className="text-center text-secondary py-5"
                  >
                    {employees.length === 0
                      ? "No employees found."
                      : "No matching employees found."}
                  </td>
                </tr>
              ) : (
                paginatedEmployees.map((employee, index) => (
                  <tr key={employee.employeeId}>
                    <td className="text-center text-secondary fw-semibold">
                      {startIndex + index + 1}
                    </td>
                    {/* Employee ID */}
                    <td className="text-nowrap">{employee.employeeId}</td>
                    {/* Employee full name */}
                    <td className="text-nowrap">
                      {employee.firstName} {employee.lastName}
                    </td>

                    {/* Employee job title */}
                    <td className="text-nowrap">{employee.jobTitle}</td>
                    {/* Employee email */}
                    <td className="text-nowrap">{employee.email}</td>
                    {/* Employee phone number */}
                    <td className="text-nowrap">
                      {employee.phoneNumber || "-"}
                    </td>
                    {/* Only HR can view employee salary */}
                    {canManageEmployees && (
                      <td className="text-nowrap fw-semibold">
                        {formatSalary(employee.salary)}
                      </td>
                    )}
                    {/* Employee department */}
                    <td className="text-nowrap">
                      {employee.department || "-"}
                    </td>
                    {/* Hire date */}
                    <td className="text-nowrap">{employee.hireDate || "-"}</td>
                    {/* Employee action buttons */}
                    {canManageEmployees && (
                      <td>
                        <div className="d-flex gap-2 flex-nowrap">
                          <button
                            className="btn btn-sm btn-outline-primary"
                            disabled={deletingEmployeeId !== null}
                            onClick={() => handleEditClick(employee)}
                          >
                            <i className="bi bi-pencil-square me-1"></i>
                            Edit
                          </button>

                          <button
                            className="btn btn-sm btn-outline-danger"
                            disabled={deletingEmployeeId !== null}
                            onClick={() => handleDeleteEmployee(employee)}
                          >
                            {deletingEmployeeId === employee.employeeId ? (
                              <>
                                <span
                                  className="spinner-border spinner-border-sm me-1"
                                  aria-hidden="true"
                                ></span>
                                Deleting...
                              </>
                            ) : (
                              <>
                                <i className="bi bi-trash me-1"></i>
                                Delete
                              </>
                            )}
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
      {filteredEmployees.length > 0 && (
        <div className="d-flex flex-column flex-lg-row justify-content-between align-items-center gap-3 mt-3">
          <div className="d-flex align-items-center gap-2">
            <small className="text-secondary text-nowrap">Show</small>

            {/* Employee entries per page selector */}
            <select
              className="form-select form-select-sm"
              style={{ width: "75px" }}
              value={itemsPerPage}
              onChange={(e) => {
                setItemsPerPage(Number(e.target.value));
                setCurrentPage(1);
              }}
            >
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
            </select>

            <small className="text-secondary text-nowrap">entries</small>
          </div>
          {/* Employee pagination information */}
          <small className="text-secondary text-nowrap">
            Showing {startIndex + 1} to{" "}
            {Math.min(startIndex + itemsPerPage, filteredEmployees.length)} of{" "}
            {filteredEmployees.length} employees
          </small>
          {/* Employee pagination navigation */}
          {totalPages > 1 && (
            <nav aria-label="Employee list pagination">
              <ul className="pagination pagination-sm mb-0">
                <li
                  className={`page-item ${currentPage === 1 ? "disabled" : ""}`}
                >
                  <button
                    className="page-link"
                    type="button"
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage((page) => page - 1)}
                  >
                    Previous
                  </button>
                </li>

                {Array.from(
                  { length: totalPages },
                  (_, index) => index + 1,
                ).map((page) => (
                  <li
                    key={page}
                    className={`page-item ${currentPage === page ? "active" : ""}`}
                  >
                    <button
                      className="page-link"
                      type="button"
                      onClick={() => setCurrentPage(page)}
                    >
                      {page}
                    </button>
                  </li>
                ))}

                <li
                  className={`page-item ${currentPage === totalPages ? "disabled" : ""}`}
                >
                  <button
                    className="page-link"
                    type="button"
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage((page) => page + 1)}
                  >
                    Next
                  </button>
                </li>
              </ul>
            </nav>
          )}
        </div>
      )}
    </div>
  );
}

export default EmployeeList;
