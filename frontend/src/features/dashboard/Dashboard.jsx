// Dashboard component
// Display employee and department statistics
function Dashboard({
  userRole, // Logged-in user's role
  employees,
  loadingEmployees,
  departments,
  loadingDepartments,
}) {
  // Check whether the logged-in user is an Employee
  const isEmployee = userRole === "EMPLOYEE";
  // Calculate employee count for each department
  const departmentEmployeeCounts = departments.map((department) => {
    // Count employees belonging to this department
    const employeeCount = employees.filter(
      (employee) => employee.department === department.departmentName,
    ).length;

    // Calculate employee percentage from total employees
    const employeePercentage =
      employees.length > 0
        ? ((employeeCount / employees.length) * 100).toFixed(1)
        : "0.0";

    return {
      departmentName: department.departmentName,
      employeeCount,
      employeePercentage,
    };
  });
  // Display a personal dashboard for Employee role
  if (isEmployee) {
    return (
      <div className="dashboard-page">
        <div className="mb-4">
          <h4 className="fw-bold mb-1">My Dashboard</h4>
          <p className="text-secondary mb-0">
            Welcome to your personal employee dashboard.
          </p>
        </div>

        <div className="row g-4">
          <div className="col-md-6 col-xl-3">
            <div className="card border-0 shadow-sm p-3 h-100 rounded-3">
              <div className="text-secondary">My Attendance</div>
              <h2 className="fw-bold mt-2 mb-0 display-6">0</h2>
              <i className="bi bi-calendar-check fs-3 text-info mt-2"></i>
              <small className="text-secondary mt-2">
                Attendance feature coming soon
              </small>
            </div>
          </div>

          <div className="col-md-6 col-xl-3">
            <div className="card border-0 shadow-sm p-3 h-100 rounded-3">
              <div className="text-secondary">My Pending Requests</div>
              <h2 className="fw-bold mt-2 mb-0 display-6">0</h2>
              <i className="bi bi-clock-history fs-3 text-warning mt-2"></i>
              <small className="text-secondary mt-2">
                Request feature coming soon
              </small>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      {/* Dashboard statistic cards */}
      <div className="row g-4">
        {/* Total Employees Card */}
        <div className="col-md-6 col-xl-3">
          <div className="card border-0 shadow-sm p-3 h-100 rounded-3">
            <div className="text-secondary">Total Employees</div>

            <h2 className="fw-bold mt-2 mb-0 display-6">
              {loadingEmployees ? "..." : employees.length}
            </h2>

            <i className="bi bi-people fs-3 text-primary mt-2"></i>

            <small className="text-secondary mt-2">Registered employees</small>
          </div>
        </div>

        {/* Total Departments Card */}
        <div className="col-md-6 col-xl-3">
          <div className="card border-0 shadow-sm p-3 h-100 rounded-3">
            <div className="text-secondary">Departments</div>

            <h2 className="fw-bold mt-2 mb-0 display-6">
              {loadingDepartments ? "..." : departments.length}
            </h2>

            <i className="bi bi-building fs-3 text-success mt-2"></i>

            <small className="text-secondary mt-2">
              Total registered departments
            </small>
          </div>
        </div>

        {/* Present Today Card */}
        <div className="col-md-6 col-xl-3">
          <div className="card border-0 shadow-sm p-3 h-100 rounded-3">
            <div className="text-secondary">Present Today</div>

            <h2 className="fw-bold mt-2 mb-0 display-6">0</h2>

            <i className="bi bi-calendar-check fs-3 text-info mt-2"></i>

            <small className="text-secondary mt-2">
              Attendance feature coming soon
            </small>
          </div>
        </div>

        {/* Pending Requests Card */}
        <div className="col-md-6 col-xl-3">
          <div className="card border-0 shadow-sm p-3 h-100 rounded-3">
            <div className="text-secondary">Pending Requests</div>

            <h2 className="fw-bold mt-2 mb-0 display-6">0</h2>

            <i className="bi bi-clock-history fs-3 text-warning mt-2"></i>

            <small className="text-secondary mt-2">
              Request feature coming soon
            </small>
          </div>
        </div>
      </div>

      {/* Employee Distribution by Department */}
      <div className="card border-0 shadow-sm rounded-3 p-4 mt-4">
        {/* Section title */}
        <h5 className="fw-bold mb-3">Employee Distribution by Department</h5>

        {/* Loading state */}
        {loadingEmployees || loadingDepartments ? (
          <p className="text-secondary mb-0">
            Loading department statistics...
          </p>
        ) : departmentEmployeeCounts.length === 0 ? (
          <p className="text-secondary mb-0">No departments available.</p>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              {/* Table column headers */}
              <thead className="table-light">
                <tr>
                  <th>Department</th>
                  <th className="text-center">Employees</th>
                  <th className="text-center">Percentage</th>
                </tr>
              </thead>

              {/* Table body: department statistics */}
              <tbody>
                {departmentEmployeeCounts.map((department) => (
                  <tr key={department.departmentName}>
                    {/* Department name */}
                    <td>{department.departmentName}</td>

                    {/* Total employees in department */}
                    <td className="text-center fw-semibold">
                      {department.employeeCount}
                    </td>

                    {/* Employee percentage */}
                    <td className="text-center">
                      <span className="badge bg-primary-subtle text-primary">
                        {department.employeePercentage}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
