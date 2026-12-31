import { useState, useEffect } from "react";
import "./App.css";
// Layout components
import Sidebar from "./components/layout/Sidebar";
import Header from "./components/layout/Header";

// Common components
import Notification from "./components/common/Notification";
// Employee–User Mapping page component
import EmployeeUserMapList from "./features/employee-user-maps/EmployeeUserMapList";
// User Account Management page
import UserAccountList from "./features/user-accounts/UserAccountList";
// Feature components
import Dashboard from "./features/dashboard/Dashboard";
import EmployeeList from "./features/employees/EmployeeList";
import DepartmentList from "./features/departments/DepartmentList";
const API_URL = "http://localhost:8080/api";
const isTokenExpired = (token) => {
  try {
    const payload = JSON.parse(
      atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")),
    );

    return !payload.exp || payload.exp * 1000 <= Date.now();
  } catch {
    return true;
  }
};
// Read the user's role from the JWT token
const getUserRole = (token) => {
  try {
    const payload = JSON.parse(
      atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")),
    );

    return payload.role || payload.authorities?.[0] || "";
  } catch {
    return "";
  }
};
const INITIAL_EMPLOYEE = {
  firstName: "",
  lastName: "",
  email: "",
  phoneNumber: "",
  jobTitle: "",
  salary: "",
  hireDate: "",
  department: "",
};
const INITIAL_DEPARTMENT = {
  departmentName: "",
  description: "",
};

function App() {
  // Store the logged-in username
  const [username, setUsername] = useState(
    localStorage.getItem("username") || "",
  );

  // Store the authenticated user's role
  // Store the authenticated user's role
  const [userRole, setUserRole] = useState(() =>
    getUserRole(localStorage.getItem("token") || ""),
  );
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    const token = localStorage.getItem("token");

    if (!token || isTokenExpired(token)) {
      localStorage.removeItem("token");
      localStorage.removeItem("username");
      return false;
    }

    return true;
  });
  // Navigation state - stores the currently selected page
  const [activePage, setActivePage] = useState("dashboard");
  // Restrict HR-only pages to HR accounts
  useEffect(() => {
    const hrOnlyPages = ["user-accounts", "employee-user-maps", "departments"];

    if (userRole !== "HR" && hrOnlyPages.includes(activePage)) {
      setActivePage("dashboard");
    }
  }, [userRole, activePage]);
  // Control mobile sidebar visibility
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  // Page titles for sidebar navigation
  const pageTitles = {
    dashboard: "Dashboard",
    employees: "Employees",
    "user-accounts": "User Accounts",
    "employee-user-maps": "User Mapping",
    departments: "Departments",
    attendance: "Attendance",
    settings: "Settings",
  };
  // Employee states
  const [employees, setEmployees] = useState([]);
  // Notification state
  const [notification, setNotification] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [showEmployeeForm, setShowEmployeeForm] = useState(false);
  const [loadingEmployees, setLoadingEmployees] = useState(false);
  const [savingEmployee, setSavingEmployee] = useState(false);
  const [newEmployee, setNewEmployee] = useState(INITIAL_EMPLOYEE);
  const [editingEmployeeId, setEditingEmployeeId] = useState(null);
  const [savingEdit, setSavingEdit] = useState(false);
  const [deletingEmployeeId, setDeletingEmployeeId] = useState(null);
  // Employee delete confirmation modal state
  const [employeeToDelete, setEmployeeToDelete] = useState(null);
  // Department states
  const [departments, setDepartments] = useState([]);
  const [loadingDepartments, setLoadingDepartments] = useState(false);
  const [showDepartmentForm, setShowDepartmentForm] = useState(false);
  const [savingDepartment, setSavingDepartment] = useState(false);
  const [newDepartment, setNewDepartment] = useState(INITIAL_DEPARTMENT);
  // Department editing states
  const [editingDepartmentId, setEditingDepartmentId] = useState(null);
  const [savingDepartmentEdit, setSavingDepartmentEdit] = useState(false);
  // Department deletion state
  // Stores the ID of the Department currently being deleted
  const [deletingDepartmentId, setDeletingDepartmentId] = useState(null);
  // Department delete confirmation modal state
  const [departmentToDelete, setDepartmentToDelete] = useState(null);
  // Handle selecting a Department for editing
  // Loads the selected Department data into the form
  const handleEditDepartment = (department) => {
    // Store the ID of the Department being edited
    setEditingDepartmentId(department.departmentId);

    // Load existing Department data into the form
    setNewDepartment({
      departmentName: department.departmentName,
      description: department.description || "",
    });

    // Make sure the Department form is visible
    setShowDepartmentForm(true);
  };
  // Handle canceling Add or Edit Department
  // Resets the form and clears the editing state
  const handleCancelDepartment = () => {
    // Reset Department form data
    setNewDepartment(INITIAL_DEPARTMENT);

    // Clear the selected Department ID
    setEditingDepartmentId(null);

    // Close the Department form
    setShowDepartmentForm(false);
  };
  // Filter employees based on multiple criteria
  const filteredEmployees = employees.filter((employee) => {
    const search = searchTerm.trim().toLowerCase();

    const searchableText = [
      employee.employeeId,
      employee.firstName,
      employee.lastName,
      employee.email,
      employee.phoneNumber,
      employee.jobTitle,
      employee.salary,
      employee.department,
    ];

    return searchableText.some((value) =>
      String(value ?? "")
        .toLowerCase()
        .includes(search),
    );
  });

  // Format salary as Indonesian Rupiah
  const formatSalary = (salary) => {
    if (salary === null || salary === undefined || salary === "") {
      return "-";
    }

    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(salary);
  };

  // Fetch employee data
  const fetchEmployees = async () => {
    setLoadingEmployees(true);

    try {
      const response = await fetch(`${API_URL}/employees`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      // Check whether the token is invalid or expired
      if (response.status === 401 || response.status === 403) {
        handleLogout();
        return;
      }

      // Handle other API errors
      if (!response.ok) {
        throw new Error("Gagal mengambil data karyawan");
      }

      const data = await response.json();
      setEmployees(data);
    } catch (error) {
      // Log error for debugging
      console.error("Fetch Employees Error:", error);

      // Display employee loading error notification
      setNotification({
        type: "error",
        message: "Failed to load employee data.",
      });
    } finally {
      setLoadingEmployees(false);
    }
  };

  // Load data based on the authenticated user's role
  useEffect(() => {
    if (!isLoggedIn) return;

    // HR and Manager can load employee data
    if (userRole === "HR" || userRole === "MANAGER") {
      fetchEmployees();
    }

    // Only HR can load department management data
    if (userRole === "HR") {
      fetchDepartments();
    }
  }, [isLoggedIn, userRole]);

  // Handle login
  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username,
          password,
        }),
      });

      if (!response.ok) {
        // Display login failure notification
        setNotification({
          type: "error",
          message: "Login failed. Please check your username and password.",
        });

        return;
      }

      // Read JSON response only after successful login
      const data = await response.json();

      localStorage.setItem("token", data.token);
      localStorage.setItem("username", data.username);
      // Read and store the role from the new JWT token
      const role = getUserRole(data.token);
      setUserRole(role);

      setUsername(data.username);
      setIsLoggedIn(true);
    } catch (error) {
      // Log error for debugging
      console.error("Login Error:", error);

      // Display login connection error notification
      setNotification({
        type: "error",
        message: "Unable to connect to server.",
      });
    }
  };

  // Handle logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("username");
    // Clear the authenticated user's role
    setUserRole("");

    setIsLoggedIn(false);
    setUsername("");
    setPassword("");
    setActivePage("dashboard");
    setEmployees([]);
    setShowEmployeeForm(false);
    setEditingEmployeeId(null);
    setNewEmployee(INITIAL_EMPLOYEE);
  };
  // Automatically log out when the JWT token expires
  useEffect(() => {
    // Do nothing if the user is not logged in
    if (!isLoggedIn) return;

    // Get the login token saved in localStorage
    const token = localStorage.getItem("token");

    // Log out immediately if the token is missing or expired
    if (!token || isTokenExpired(token)) {
      handleLogout();
      return;
    }

    // Decode the token to read its expiration time
    const payload = JSON.parse(
      atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")),
    );

    // Calculate how many milliseconds remain before the token expires
    const remainingTime = payload.exp * 1000 - Date.now();

    // Schedule automatic logout when the token expires
    const timeoutId = window.setTimeout(handleLogout, remainingTime);

    // Cancel the scheduled logout when this effect is cleaned up
    return () => window.clearTimeout(timeoutId);
  }, [isLoggedIn]);

  // Fetch all departments from the backend API
  const fetchDepartments = async () => {
    // Show loading state
    setLoadingDepartments(true);

    try {
      // Send GET request to retrieve all Departments
      const response = await fetch(`${API_URL}/departments`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      // Handle expired or invalid login session
      if (response.status === 401 || response.status === 403) {
        handleLogout();
        return;
      }

      // Handle API errors
      if (!response.ok) {
        throw new Error("Failed to fetch departments.");
      }

      // Convert response into JSON
      const data = await response.json();

      // Save Department data into React state
      setDepartments(data);
    } catch (error) {
      // Log error for debugging
      console.error("Fetch Departments Error:", error);

      // Display department loading error notification
      setNotification({
        type: "error",
        message: "Failed to load department data.",
      });
    } finally {
      // Stop loading state
      setLoadingDepartments(false);
    }
  };

  // Handle employee input changes
  const handleEmployeeChange = (e) => {
    const { name, value } = e.target;

    setNewEmployee((previous) => ({
      ...previous,
      [name]: value,
    }));
  };
  // Handle changes in Department form inputs
  // Updates department name and description in React state
  const handleDepartmentChange = (event) => {
    const { name, value } = event.target;

    setNewDepartment((prev) => ({
      ...prev,
      [name]: value,
    }));
  };
  // Handle adding a new Department
  // Sends Department data to the backend API and saves it to the database
  const handleAddDepartment = async (event) => {
    // Prevent the browser from refreshing the page
    event.preventDefault();

    // Check that the Department Name is not empty
    // Check that the Department Name is not empty
    if (!newDepartment.departmentName.trim()) {
      setNotification({
        type: "error",
        message: "Department name is required.",
      });
      return;
    }

    // Show loading state while saving
    setSavingDepartment(true);

    try {
      // Send new Department data to the backend API
      const response = await fetch(`${API_URL}/departments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify(newDepartment),
      });

      // Handle expired or invalid login session
      if (response.status === 401 || response.status === 403) {
        handleLogout();
        return;
      }

      // Handle API errors
      // Handle API errors
      if (!response.ok) {
        // Read the error message returned by the backend
        const errorMessage = await response.text();

        // Show the specific error message
        // Handle duplicate Department name
        if (response.status === 409) {
          setNotification({
            type: "error",
            message: errorMessage || "Department name already exists.",
          });
          return;
        }

        // Handle other API errors
        throw new Error(errorMessage || "Failed to create Department.");
      }

      // Show Department creation success notification
      setNotification({
        type: "success",
        message: "Department added successfully!",
      });
      // Reset form and close it
      setNewDepartment(INITIAL_DEPARTMENT);
      setShowDepartmentForm(false);

      // Refresh Department list
      await fetchDepartments();
    } catch (error) {
      // Log error for debugging
      console.error("Add Department Error:", error);

      // Display error notification
      setNotification({
        type: "error",
        message: "Failed to add Department. Please try again.",
      });
    } finally {
      // Stop loading state
      setSavingDepartment(false);
    }
  };
  // Handle updating an existing Department
  // Sends updated Department data to the backend API
  const handleUpdateDepartment = async (event) => {
    // Prevent the browser from refreshing the page
    event.preventDefault();

    // Validate Department Name
    if (!newDepartment.departmentName.trim()) {
      setNotification({
        type: "error",
        message: "Department name is required.",
      });
      return;
    }

    // Show loading state while updating
    setSavingDepartmentEdit(true);

    try {
      // Send updated Department data to the backend API
      const response = await fetch(
        `${API_URL}/departments/${editingDepartmentId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
          body: JSON.stringify(newDepartment),
        },
      );

      // Handle expired or invalid login session
      if (response.status === 401 || response.status === 403) {
        handleLogout();
        return;
      }

      // Handle API errors and display the actual server response
      if (!response.ok) {
        const errorMessage = await response.text();

        // Display a specific message for duplicate Department names
        // Handle duplicate Department name
        if (response.status === 409) {
          setNotification({
            type: "error",
            message: "Department name already exists. Please use another name.",
          });
          return;
        }
        // Display other API errors
        console.error(
          "Update Department Error:",
          response.status,
          errorMessage,
        );

        // Show error notification
        setNotification({
          type: "error",
          message: `Failed to update Department: ${errorMessage}`,
        });

        return;
      }
      // Show Department update success notification
      setNotification({
        type: "success",
        message: "Department updated successfully!",
      });

      // Reset form and editing state
      setNewDepartment(INITIAL_DEPARTMENT);
      setEditingDepartmentId(null);
      setShowDepartmentForm(false);

      // Refresh Department list
      await fetchDepartments();
    } catch (error) {
      // Log error for debugging
      console.error("Update Department Error:", error);

      // Display error notification
      setNotification({
        type: "error",
        message: "Failed to update Department. Please try again.",
      });
    } finally {
      // Stop loading state
      setSavingDepartmentEdit(false);
    }
  };
  // Handle deleting an existing Department
  // Sends a DELETE request to the backend API
  // Handle selecting a Department for deletion
  const handleDeleteDepartment = (department) => {
    // Store selected Department for delete confirmation
    setDepartmentToDelete(department);
  };
  // Confirm and delete selected Department
  const confirmDeleteDepartment = async () => {
    // Stop if no Department has been selected
    if (!departmentToDelete) return;

    // Get selected Department information
    const department = departmentToDelete;
    const departmentId = department.departmentId;

    // Show deleting state
    setDeletingDepartmentId(departmentId);

    try {
      // Send DELETE request to backend API
      const response = await fetch(`${API_URL}/departments/${departmentId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      // Handle expired or invalid login session
      if (response.status === 401 || response.status === 403) {
        handleLogout();
        return;
      }

      // Handle deletion errors
      if (!response.ok) {
        const errorMessage = await response.text();
        console.error(
          "Delete Department Error:",
          response.status,
          errorMessage,
        );

        setNotification({
          type: "error",
          message:
            errorMessage || "Failed to delete Department. Please try again.",
        });

        return;
      }

      // Show success notification
      setNotification({
        type: "success",
        message: `Department ${department.departmentName} deleted successfully!`,
      });

      // Close confirmation modal
      setDepartmentToDelete(null);

      // Refresh Department list
      await fetchDepartments();
    } catch (error) {
      // Handle connection errors
      console.error("Delete Department Error:", error);

      setNotification({
        type: "error",
        message: "Unable to connect to server.",
      });
    } finally {
      // Reset deleting state
      setDeletingDepartmentId(null);
    }
  };

  // Open employee edit form
  const handleEditClick = (employee) => {
    setEditingEmployeeId(employee.employeeId);

    setNewEmployee({
      firstName: employee.firstName || "",
      lastName: employee.lastName || "",
      email: employee.email || "",
      phoneNumber: employee.phoneNumber || "",
      jobTitle: employee.jobTitle || "",
      salary: employee.salary ?? "",
      hireDate: employee.hireDate || "",
      department: employee.department || "",
    });

    setShowEmployeeForm(true);
  };

  // Handle add employee
  const handleAddEmployee = async (e) => {
    e.preventDefault();
    setSavingEmployee(true);

    const employeeData = {
      ...newEmployee,
      salary: newEmployee.salary === "" ? null : Number(newEmployee.salary),
    };

    try {
      const response = await fetch(`${API_URL}/employees`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify(employeeData),
      });

      if (!response.ok) {
        const errorText = await response.text();

        console.error("Add Employee Error:", response.status, errorText);

        if (response.status === 409) {
          // Display duplicate email notification
          setNotification({
            type: "error",
            message:
              "Email address already exists. Please use a different email.",
          });

          return;
        }
        // Display other API errors
        setNotification({
          type: "error",
          message: `Failed to add employee: ${errorText}`,
        });

        return;
      }

      // Display employee creation success notification
      setNotification({
        type: "success",
        message: "Employee added successfully!",
      });

      setNewEmployee(INITIAL_EMPLOYEE);
      setShowEmployeeForm(false);

      await fetchEmployees();
    } catch (error) {
      // Log error for debugging
      console.error("Add Employee Error:", error);

      // Display connection error notification
      setNotification({
        type: "error",
        message: "Unable to connect to server.",
      });
    } finally {
      setSavingEmployee(false);
    }
  };

  // Handle update employee
  const handleUpdateEmployee = async (e) => {
    e.preventDefault();
    setSavingEdit(true);

    const employeeData = {
      ...newEmployee,
      salary: newEmployee.salary === "" ? null : Number(newEmployee.salary),
    };

    try {
      const response = await fetch(
        `${API_URL}/employees/${editingEmployeeId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
          body: JSON.stringify(employeeData),
        },
      );

      if (!response.ok) {
        const errorText = await response.text();

        console.error("Update Employee Error:", response.status, errorText);

        // Display a specific message for duplicate email addresses
        if (response.status === 409) {
          // Display duplicate email notification
          setNotification({
            type: "error",
            message:
              "Email address already exists. Please use a different email.",
          });

          return;
        }

        // Display other API errors
        setNotification({
          type: "error",
          message: `Failed to update employee: ${errorText}`,
        });

        return;
      }

      // Display employee update success notification
      setNotification({
        type: "success",
        message: "Employee updated successfully!",
      });

      setEditingEmployeeId(null);
      setNewEmployee(INITIAL_EMPLOYEE);
      setShowEmployeeForm(false);

      await fetchEmployees();
    } catch (error) {
      // Log error for debugging
      console.error("Update Employee Error:", error);

      // Display connection error notification
      setNotification({
        type: "error",
        message: "Unable to connect to server.",
      });
    } finally {
      setSavingEdit(false);
    }
  };

  // Handle delete employee
  const handleDeleteEmployee = (employee) => {
    // Store selected employee for delete confirmation
    setEmployeeToDelete(employee);
  };
  // Confirm and delete selected employee
  const confirmDeleteEmployee = async () => {
    // Stop if no employee has been selected
    if (!employeeToDelete) return;

    // Get selected employee information
    const employee = employeeToDelete;
    const employeeId = employee.employeeId;

    // Show deleting state
    setDeletingEmployeeId(employeeId);

    try {
      // Send delete request to backend
      const response = await fetch(`${API_URL}/employees/${employeeId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      // Handle deletion errors
      if (!response.ok) {
        const errorText = await response.text();
        console.error("Delete Employee Error:", response.status, errorText);

        setNotification({
          type: "error",
          message: "Failed to delete employee. Please try again.",
        });

        return;
      }

      // Show success notification
      setNotification({
        type: "success",
        message: `Employee ${employee.firstName} ${employee.lastName} deleted successfully!`,
      });

      // Close confirmation modal
      setEmployeeToDelete(null);

      // Refresh employee list
      await fetchEmployees();
    } catch (error) {
      // Handle connection errors
      console.error("Delete Employee Error:", error);

      setNotification({
        type: "error",
        message: "Unable to connect to server.",
      });
    } finally {
      // Reset deleting state
      setDeletingEmployeeId(null);
    }
  };
  // Login Page
  if (!isLoggedIn) {
    return (
      <div className="login-page">
        {/* Display application notifications on Login Page */}
        <Notification
          notification={notification}
          onClose={() => setNotification(null)}
        />
        <div className="login-card">
          <div className="login-brand">
            <div className="brand-icon">EMS</div>

            <h1>Employee Management System</h1>
            <p>Manage your workforce efficiently</p>

            <div className="brand-dots"></div>
          </div>

          <div className="login-form-panel">
            <div className="login-heading">
              <h2>USER LOGIN</h2>
              <p>Please sign in to your account</p>
            </div>

            <form onSubmit={handleLogin}>
              <label>Username or Email</label>

              <input
                type="text"
                placeholder="Enter your username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />

              <label>Password</label>

              <div className="password-wrapper">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />

                <button
                  type="button"
                  className="show-password"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>

              <div className="login-options">
                <label className="remember">
                  <input type="checkbox" />
                  Remember me
                </label>

                <a href="#forgot">Forgot Password?</a>
              </div>

              <button type="submit" className="login-button">
                Login
              </button>
            </form>

            <p className="login-footer">© 2026 Employee Management System</p>
          </div>
        </div>
      </div>
    );
  }

  // Dashboard Page
  return (
    <div className="dashboard d-flex min-vh-100 bg-light">
      {/* Sidebar */}
      {/* Sidebar */}
      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
        isMobileSidebarOpen={isMobileSidebarOpen}
        setIsMobileSidebarOpen={setIsMobileSidebarOpen}
        userRole={userRole}
      />

      {/* Main Content */}
      <main className="flex-grow-1 p-4">
        {/* Header */}
        <Header
          title={pageTitles[activePage]}
          username={username}
          onLogout={handleLogout}
          onMenuClick={() => setIsMobileSidebarOpen(true)}
        />
        {/* Display application notifications on Dashboard */}
        <Notification
          notification={notification}
          onClose={() => setNotification(null)}
        />

        {/* Employee Delete Confirmation Modal */}
        {employeeToDelete && (
          <div
            className="modal d-block"
            tabIndex="-1"
            role="dialog"
            aria-modal="true"
            aria-labelledby="deleteEmployeeModalLabel"
            style={{
              backgroundColor: "rgba(15, 23, 42, 0.55)",
              zIndex: 1055,
            }}
          >
            <div className="modal-dialog modal-dialog-centered" role="document">
              <div className="modal-content border-0 shadow">
                {/* Modal Header */}
                <div className="modal-header border-0 pb-0">
                  <div className="d-flex align-items-center gap-3">
                    <div className="rounded-circle bg-danger-subtle text-danger p-3">
                      <i className="bi bi-exclamation-triangle-fill fs-4"></i>
                    </div>

                    <h5 className="modal-title" id="deleteEmployeeModalLabel">
                      Delete Employee?
                    </h5>
                  </div>

                  <button
                    type="button"
                    className="btn-close"
                    aria-label="Close"
                    onClick={() => setEmployeeToDelete(null)}
                    disabled={deletingEmployeeId !== null}
                  ></button>
                </div>

                {/* Modal Body */}
                <div className="modal-body">
                  Are you sure you want to delete{" "}
                  <strong>
                    {employeeToDelete.firstName} {employeeToDelete.lastName}
                  </strong>{" "}
                  (ID: <strong>{employeeToDelete.employeeId}</strong>)? This
                  action cannot be undone.
                </div>

                {/* Modal Footer */}
                <div className="modal-footer border-0 pt-0">
                  <button
                    type="button"
                    className="btn btn-light"
                    onClick={() => setEmployeeToDelete(null)}
                    disabled={deletingEmployeeId !== null}
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    className="btn btn-danger"
                    onClick={confirmDeleteEmployee}
                    disabled={deletingEmployeeId !== null}
                  >
                    {deletingEmployeeId === employeeToDelete.employeeId ? (
                      <>
                        <span
                          className="spinner-border spinner-border-sm me-2"
                          aria-hidden="true"
                        ></span>
                        Deleting...
                      </>
                    ) : (
                      <>
                        <i className="bi bi-trash me-2"></i>
                        Delete Employee
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
        {/* Department Delete Confirmation Modal */}
        {departmentToDelete && (
          <div
            className="modal d-block"
            tabIndex="-1"
            role="dialog"
            aria-modal="true"
            aria-labelledby="deleteDepartmentModalLabel"
            style={{
              backgroundColor: "rgba(15, 23, 42, 0.55)",
              zIndex: 1055,
            }}
          >
            <div className="modal-dialog modal-dialog-centered" role="document">
              <div className="modal-content border-0 shadow">
                {/* Modal Header */}
                <div className="modal-header border-0 pb-0">
                  <div className="d-flex align-items-center gap-3">
                    <div className="rounded-circle bg-danger-subtle text-danger p-3">
                      <i className="bi bi-exclamation-triangle-fill fs-4"></i>
                    </div>

                    <h5 className="modal-title" id="deleteDepartmentModalLabel">
                      Delete Department?
                    </h5>
                  </div>

                  <button
                    type="button"
                    className="btn-close"
                    aria-label="Close"
                    onClick={() => setDepartmentToDelete(null)}
                    disabled={deletingDepartmentId !== null}
                  ></button>
                </div>

                {/* Modal Body */}
                <div className="modal-body">
                  Are you sure you want to delete{" "}
                  <strong>{departmentToDelete.departmentName}</strong> (ID:{" "}
                  <strong>{departmentToDelete.departmentId}</strong>)? This
                  action cannot be undone.
                </div>

                {/* Modal Footer */}
                <div className="modal-footer border-0 pt-0">
                  <button
                    type="button"
                    className="btn btn-light"
                    onClick={() => setDepartmentToDelete(null)}
                    disabled={deletingDepartmentId !== null}
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    className="btn btn-danger"
                    onClick={confirmDeleteDepartment}
                    disabled={deletingDepartmentId !== null}
                  >
                    {deletingDepartmentId ===
                    departmentToDelete.departmentId ? (
                      <>
                        <span
                          className="spinner-border spinner-border-sm me-2"
                          aria-hidden="true"
                        ></span>
                        Deleting...
                      </>
                    ) : (
                      <>
                        <i className="bi bi-trash me-2"></i>
                        Delete Department
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
        {/* Dashboard Statistics */}
        {activePage === "dashboard" && (
          <Dashboard
            userRole={userRole} // Logged-in user's role
            // Employee statistics
            employees={employees}
            loadingEmployees={loadingEmployees}
            // Department statistics
            departments={departments}
            loadingDepartments={loadingDepartments}
          />
        )}
        {/* Employee List */}
        {activePage === "employees" && (
          <EmployeeList
            userRole={userRole}
            employees={employees}
            departments={departments}
            filteredEmployees={filteredEmployees}
            loadingEmployees={loadingEmployees}
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            showEmployeeForm={showEmployeeForm}
            setShowEmployeeForm={setShowEmployeeForm}
            savingEmployee={savingEmployee}
            savingEdit={savingEdit}
            newEmployee={newEmployee}
            setNewEmployee={setNewEmployee}
            editingEmployeeId={editingEmployeeId}
            setEditingEmployeeId={setEditingEmployeeId}
            handleEmployeeChange={handleEmployeeChange}
            handleAddEmployee={handleAddEmployee}
            handleUpdateEmployee={handleUpdateEmployee}
            handleEditClick={handleEditClick}
            handleDeleteEmployee={handleDeleteEmployee}
            deletingEmployeeId={deletingEmployeeId}
            formatSalary={formatSalary}
            INITIAL_EMPLOYEE={INITIAL_EMPLOYEE}
          />
        )}
        {/* User Account Management Page */}
        {activePage === "user-accounts" && (
          <UserAccountList setNotification={setNotification} />
        )}
        {/* Employee–User Mapping Page */}
        {activePage === "employee-user-maps" && <EmployeeUserMapList />}
        {/* Departments Page */}
        {activePage === "departments" && (
          <DepartmentList
            // Department data
            departments={departments}
            loadingDepartments={loadingDepartments}
            // Department form states
            showDepartmentForm={showDepartmentForm}
            setShowDepartmentForm={setShowDepartmentForm}
            savingDepartment={savingDepartment}
            newDepartment={newDepartment}
            // Department form handlers
            handleDepartmentChange={handleDepartmentChange}
            handleAddDepartment={handleAddDepartment}
            // Edit Department props
            handleEditDepartment={handleEditDepartment}
            editingDepartmentId={editingDepartmentId}
            savingDepartmentEdit={savingDepartmentEdit}
            handleUpdateDepartment={handleUpdateDepartment}
            // Handle canceling Department form
            handleCancelDepartment={handleCancelDepartment}
            // Department deletion props
            handleDeleteDepartment={handleDeleteDepartment}
            deletingDepartmentId={deletingDepartmentId}
          />
        )}

        {/* Attendance Page */}
        {activePage === "attendance" && (
          <div className="card border-0 shadow-sm p-4 mt-4">
            <h5 className="fw-bold">Attendance</h5>
            <p className="text-secondary mb-0">
              Attendance management will be available here.
            </p>
          </div>
        )}

        {/* Settings Page */}
        {activePage === "settings" && (
          <div className="card border-0 shadow-sm p-4 mt-4">
            <h5 className="fw-bold">Settings</h5>
            <p className="text-secondary mb-0">
              Application settings will be available here.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
