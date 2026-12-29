// Import React Hooks
import { useEffect, useRef, useState } from "react";
// Department management component
function DepartmentList({
  departments,
  loadingDepartments,
  showDepartmentForm,
  setShowDepartmentForm,
  savingDepartment,
  newDepartment,
  handleDepartmentChange,
  handleAddDepartment,
  handleEditDepartment,
  editingDepartmentId,
  savingDepartmentEdit,
  handleUpdateDepartment,
  handleCancelDepartment,
  handleDeleteDepartment,
  deletingDepartmentId,
}) {
  // Department search state
  const [searchTerm, setSearchTerm] = useState("");

  // Department pagination settings
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);
  // Reference for automatic scrolling to department form
  const departmentFormRef = useRef(null);
  // Filter departments by name or description
  const filteredDepartments = departments.filter((department) => {
    const searchValue = searchTerm.toLowerCase().trim();

    return (
      department.departmentName?.toLowerCase().includes(searchValue) ||
      department.description?.toLowerCase().includes(searchValue)
    );
  });

  // Calculate pagination values using filtered data
  const totalPages = Math.ceil(filteredDepartments.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;

  // Get departments for the current page
  const currentDepartments = filteredDepartments.slice(
    startIndex,
    startIndex + itemsPerPage,
  );

  // Reset pagination when search term changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  // Keep current page valid when departments are added or deleted
  useEffect(() => {
    if (currentPage > totalPages && totalPages > 0) {
      setCurrentPage(totalPages);
    } else if (totalPages === 0 && currentPage !== 1) {
      setCurrentPage(1);
    }
  }, [currentPage, totalPages]);
  // Automatically scroll to department form when editing
  useEffect(() => {
    if (editingDepartmentId && showDepartmentForm) {
      departmentFormRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }, [editingDepartmentId, showDepartmentForm]);

  return (
    <div id="departments" className="card border-0 shadow-sm mt-4 p-4">
      {/* Department Header */}
      {/* Department header with proper spacing */}
      {/* Department header: title left, button right */}
      <div className="d-flex justify-content-between align-items-center mb-4 gap-3 flex-nowrap">
        <h5 className="fw-bold mb-0">Department List</h5>

        {/* Button to open or close Add Department form */}
        <button
          type="button"
          className="btn btn-primary flex-shrink-0"
          onClick={() => setShowDepartmentForm(!showDepartmentForm)}
        >
          <i className="bi bi-plus-lg me-2"></i>
          {showDepartmentForm ? "Close Form" : "Add Department"}
        </button>
      </div>

      {/* Add Department Form */}
      {showDepartmentForm && (
        <div ref={departmentFormRef} className="card border bg-light p-4 mb-4">
          {/* Form title and description */}
          <h5 className="fw-bold mb-1">
            {editingDepartmentId ? "Edit Department" : "Add New Department"}
          </h5>

          <p className="text-secondary mb-4">
            {editingDepartmentId
              ? "Update the department information below."
              : "Enter the department information below."}
          </p>
          {/* Submit form for adding or updating a Department */}
          <form
            onSubmit={
              editingDepartmentId ? handleUpdateDepartment : handleAddDepartment
            }
          >
            {/* Department Name Input */}
            <div className="mb-3">
              <label className="form-label fw-semibold">Department Name</label>

              <input
                type="text"
                className="form-control"
                name="departmentName"
                placeholder="Enter department name"
                value={newDepartment.departmentName}
                onChange={handleDepartmentChange}
                maxLength="100"
                required
              />
            </div>

            {/* Department Description Input */}
            <div className="mb-3">
              <label className="form-label fw-semibold">Description</label>

              <textarea
                className="form-control"
                name="description"
                rows="3"
                placeholder="Enter department description"
                value={newDepartment.description}
                onChange={handleDepartmentChange}
                maxLength="500"
              />
            </div>

            {/* Form Action Buttons */}
            {/* Keep form action buttons aligned with consistent spacing */}
            <div className="d-flex gap-2 mt-4 flex-wrap">
              {/* Submit button for Add or Update Department */}
              {/* Submit button for Add or Update Department */}
              <button
                type="submit"
                className="btn btn-primary"
                disabled={savingDepartment || savingDepartmentEdit}
              >
                {savingDepartment || savingDepartmentEdit ? (
                  <>
                    {/* Show spinner while saving */}
                    <span className="spinner-border spinner-border-sm me-2"></span>
                    Saving...
                  </>
                ) : (
                  <>
                    {/* Show icon and button label */}
                    <i className="bi bi-check-lg me-2"></i>
                    {editingDepartmentId
                      ? "Update Department"
                      : "Save Department"}
                  </>
                )}
              </button>
              {/* Cancel Add or Edit Department form */}
              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={handleCancelDepartment}
                disabled={savingDepartment || savingDepartmentEdit}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Department Search */}
      <div className="row mb-4">
        <div className="col-md-6">
          <label className="form-label fw-semibold">Search Departments</label>

          <div className="input-group">
            <span className="input-group-text">
              <i className="bi bi-search"></i>
            </span>

            <input
              type="text"
              className="form-control"
              placeholder="Search by department name or description..."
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

      {/* Department Table */}
      {loadingDepartments ? (
        <p>Loading departments...</p>
      ) : (
        <div className="table-responsive">
          <table className="table table-hover align-middle">
            {/* Department table header */}
            <thead className="table-light">
              <tr>
                {/* Center the row number column */}
                <th className="text-center" style={{ width: "55px" }}>
                  No.
                </th>
                <th>Department ID</th>
                <th>Department Name</th>
                <th>Description</th>
                <th>Created At</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredDepartments.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center text-secondary py-4">
                    {searchTerm
                      ? "No departments match your search."
                      : "No departments found."}
                  </td>
                </tr>
              ) : (
                currentDepartments.map((department, index) => (
                  <tr key={department.departmentId}>
                    {/* Display continuous row number across pages */}
                    {/* Center the continuous row number */}
                    <td className="text-center text-secondary fw-semibold">
                      {startIndex + index + 1}
                    </td>

                    <td>{department.departmentId}</td>
                    <td>{department.departmentName}</td>
                    <td>{department.description || "-"}</td>
                    {/* Keep creation date on a single line */}
                    <td className="text-nowrap">
                      {department.createdAt || "-"}
                    </td>

                    <td>
                      {/* Keep action buttons aligned in one row */}
                      <div className="d-flex gap-2 flex-nowrap">
                        {/* Button to edit an existing Department */}
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-primary"
                          disabled={deletingDepartmentId !== null}
                          onClick={() => handleEditDepartment(department)}
                        >
                          <i className="bi bi-pencil-square me-1"></i>
                          Edit
                        </button>

                        {/* Button to delete an existing Department */}
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-danger"
                          disabled={deletingDepartmentId !== null}
                          onClick={() => handleDeleteDepartment(department)}
                        >
                          {deletingDepartmentId === department.departmentId ? (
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
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Department Pagination Controls */}
      {filteredDepartments.length > 0 && (
        <div className="d-flex flex-column flex-lg-row justify-content-between align-items-center gap-3 mt-3">
          {/* Page size selector */}
          <div className="d-flex align-items-center gap-2">
            <small className="text-secondary text-nowrap">Show</small>

            <select
              className="form-select form-select-sm"
              style={{ width: "75px" }}
              value={itemsPerPage}
              onChange={(e) => {
                // Change page size and reset to first page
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

          {/* Department record information */}
          <small className="text-secondary text-nowrap">
            Showing {startIndex + 1} to{" "}
            {Math.min(startIndex + itemsPerPage, filteredDepartments.length)} of{" "}
            {filteredDepartments.length} departments
          </small>

          {/* Pagination navigation */}
          {totalPages > 1 && (
            <nav aria-label="Department list pagination">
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

export default DepartmentList;
