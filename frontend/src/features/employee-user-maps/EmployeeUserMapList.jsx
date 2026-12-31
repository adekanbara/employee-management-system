import { useEffect, useState } from "react";

// User Mapping page component
function EmployeeUserMapList() {
  const [mappings, setMappings] = useState([]);
  const [loading, setLoading] = useState(false);
  // User account and employee options
  const [users, setUsers] = useState([]);
  const [employees, setEmployees] = useState([]);

  // Loading state for dropdown data
  const [loadingOptions, setLoadingOptions] = useState(false);

  // Selected user and employee
  const [selectedUserId, setSelectedUserId] = useState("");
  const [selectedEmployeeId, setSelectedEmployeeId] = useState("");
  // Mapping creation state
  const [saving, setSaving] = useState(false);

  // Notification message
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");
  // Automatically clear notification after 4 seconds.
  useEffect(() => {
    if (!message) return;

    const timer = setTimeout(() => {
      setMessage("");
    }, 4000);

    return () => clearTimeout(timer);
  }, [message]);
  // Create a new employee-user mapping
  const handleCreateMapping = async () => {
    // Validate selected options
    if (!selectedUserId || !selectedEmployeeId) {
      setMessage("Please select both a login account and an employee.");
      setMessageType("danger");
      return;
    }

    setSaving(true);
    setMessage("");

    try {
      const token = localStorage.getItem("token");

      // Send mapping data to backend
      const response = await fetch(
        `http://localhost:8080/api/employee-user-maps?userId=${selectedUserId}&employeeId=${selectedEmployeeId}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.message || "Failed to create employee-user mapping.",
        );
      }

      // Show success message
      setMessage("Employee-user mapping created successfully.");
      setMessageType("success");

      // Reset selections
      setSelectedUserId("");
      setSelectedEmployeeId("");

      // Refresh mapping list
      const mappingsResponse = await fetch(
        "http://localhost:8080/api/employee-user-maps",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (mappingsResponse.ok) {
        const mappingsData = await mappingsResponse.json();
        setMappings(mappingsData);
      }
    } catch (error) {
      console.error("Create Mapping Error:", error);
      setMessage(error.message);
      setMessageType("danger");
    } finally {
      setSaving(false);
    }
  };
  // Load existing employee-user mappings
  useEffect(() => {
    const fetchMappings = async () => {
      setLoading(true);

      try {
        const response = await fetch(
          "http://localhost:8080/api/employee-user-maps",
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          },
        );

        if (!response.ok) {
          throw new Error("Failed to load user mappings.");
        }

        const data = await response.json();
        setMappings(data);
      } catch (error) {
        console.error("Fetch User Mappings Error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchMappings();
  }, []);
  // Load user accounts and employee options
  useEffect(() => {
    const fetchOptions = async () => {
      setLoadingOptions(true);

      try {
        const token = localStorage.getItem("token");

        // Fetch login accounts
        const usersResponse = await fetch("http://localhost:8080/api/users", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!usersResponse.ok) {
          throw new Error("Failed to load user accounts.");
        }

        const usersData = await usersResponse.json();
        setUsers(usersData);

        // Fetch employee records
        const employeesResponse = await fetch(
          "http://localhost:8080/api/employees",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        if (!employeesResponse.ok) {
          throw new Error("Failed to load employee records.");
        }

        const employeesData = await employeesResponse.json();
        setEmployees(employeesData);
      } catch (error) {
        console.error("Fetch Mapping Options Error:", error);
      } finally {
        setLoadingOptions(false);
      }
    };

    fetchOptions();
  }, []);
  return (
    <div className="container-fluid">
      <div className="card shadow-sm">
        <div className="card-body">
          <h5 className="card-title mb-3">Employee–User Mapping</h5>
          {/* Mapping operation notification */}
          {message && (
            <div
              className={`alert alert-${messageType} alert-dismissible fade show`}
              role="alert"
            >
              {message}
              <button
                type="button"
                className="btn-close"
                aria-label="Close"
                onClick={() => setMessage("")}
              ></button>
            </div>
          )}
          {/* Create Employee–User Mapping Form */}
          <div className="row g-3 mb-4">
            {/* Select login account */}
            <div className="col-md-5">
              <label className="form-label">Login Account</label>
              <select
                className="form-select"
                value={selectedUserId}
                onChange={(e) => setSelectedUserId(e.target.value)}
                disabled={loadingOptions}
              >
                <option value="">Select login account</option>

                {users.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.username} ({user.role})
                  </option>
                ))}
              </select>
            </div>

            {/* Select employee */}
            <div className="col-md-5">
              <label className="form-label">Employee</label>
              <select
                className="form-select"
                value={selectedEmployeeId}
                onChange={(e) => setSelectedEmployeeId(e.target.value)}
                disabled={loadingOptions}
              >
                <option value="">Select employee</option>

                {employees.map((employee) => (
                  <option key={employee.employeeId} value={employee.employeeId}>
                    {employee.firstName} {employee.lastName} (ID:{" "}
                    {employee.employeeId})
                  </option>
                ))}
              </select>
            </div>

            {/* Create mapping button */}
            <div className="col-md-2 d-flex align-items-end">
              <button
                type="button"
                className="btn btn-primary w-100"
                onClick={handleCreateMapping}
                disabled={saving || loadingOptions}
              >
                {saving ? "Creating..." : "Create Mapping"}
              </button>
            </div>
          </div>
          {loading ? (
            <p>Loading mappings...</p>
          ) : mappings.length === 0 ? (
            <p className="text-muted mb-0">No employee-user mappings found.</p>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle">
                <thead>
                  <tr>
                    <th>Map ID</th>
                    <th>Username</th>
                    <th>Employee ID</th>
                    <th>Created At</th>
                    <th>Created By</th>
                  </tr>
                </thead>

                <tbody>
                  {mappings.map((mapping) => (
                    <tr key={mapping.mapId}>
                      <td>{mapping.mapId}</td>
                      <td>{mapping.username}</td>
                      <td>{mapping.employeeId}</td>
                      <td>{new Date(mapping.createdAt).toLocaleString()}</td>
                      <td>{mapping.createdByUsername || "-"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default EmployeeUserMapList;
