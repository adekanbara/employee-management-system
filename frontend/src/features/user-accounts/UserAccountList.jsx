import { useEffect, useState } from "react";

// Receive the global notification handler from App.jsx.
function UserAccountList({ setNotification }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  // Control visibility of the Create User form.
  const [showCreateForm, setShowCreateForm] = useState(false);
  // Store the user search keyword.
  const [searchTerm, setSearchTerm] = useState("");
  // Store the selected role filter.
  const [roleFilter, setRoleFilter] = useState("ALL");
  // Store the selected account status filter.
  const [statusFilter, setStatusFilter] = useState("ALL");
  // Store the user account currently being edited.
  const [editingUser, setEditingUser] = useState(null);
  // Store the user account selected for password reset.
  const [resettingUser, setResettingUser] = useState(null);
  // Store the user account selected for status confirmation.
  const [statusChangingUser, setStatusChangingUser] = useState(null);
  // Store the new password.
  const [newPassword, setNewPassword] = useState("");
  // New account form
  const [newUser, setNewUser] = useState({
    username: "",
    email: "",
    password: "",
    role: "EMPLOYEE",
  });

  // Load existing user accounts
  const fetchUsers = async () => {
    setLoading(true);

    try {
      const response = await fetch("http://localhost:8080/api/users", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      if (!response.ok) {
        throw new Error("Failed to load user accounts.");
      }

      const data = await response.json();
      setUsers(data);
    } catch (error) {
      // Display user account loading error using the global notification.
      setNotification({
        type: "error",
        message: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);
  // Filter users by search keyword and selected role.
  const filteredUsers = users.filter((user) => {
    const keyword = searchTerm.toLowerCase();

    const matchesSearch =
      user.username.toLowerCase().includes(keyword) ||
      user.email.toLowerCase().includes(keyword);

    const matchesRole = roleFilter === "ALL" || user.role === roleFilter;

    // Filter accounts by active or inactive status.
    // Filter accounts using the active property returned by the backend.
    const matchesStatus =
      statusFilter === "ALL" ||
      (statusFilter === "ACTIVE" && user.active) ||
      (statusFilter === "INACTIVE" && !user.active);
    return matchesSearch && matchesRole && matchesStatus;
  });
  // Select a user account for editing.
  // Open Edit form and close Reset Password form.
  const handleEditClick = (user) => {
    setShowCreateForm(false);
    setResettingUser(null);
    setNewPassword("");

    setEditingUser({
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
    });
  };
  // Update form values
  const handleChange = (e) => {
    const { name, value } = e.target;

    setNewUser((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Create a new login account
  const handleCreateUser = async (e) => {
    e.preventDefault();

    setSaving(true);

    try {
      const response = await fetch("http://localhost:8080/api/users", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify(newUser),
      });

      const responseData = await response.json();

      if (!response.ok) {
        throw new Error(
          responseData.message || "Failed to create user account.",
        );
      }

      // Display success notification using the global notification.
      setNotification({
        type: "success",
        message: "User account created successfully.",
      });

      // Reset form after successful creation
      setNewUser({
        username: "",
        email: "",
        password: "",
        role: "EMPLOYEE",
      });

      // Close the Create User form after successful creation.
      setShowCreateForm(false);

      // Refresh account list
      await fetchUsers();
    } catch (error) {
      // Display error notification using the global notification.
      setNotification({
        type: "error",
        message: error.message,
      });
    } finally {
      setSaving(false);
    }
  };
  // Save changes to an existing user account.
  const handleUpdateUser = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      const response = await fetch(
        `http://localhost:8080/api/users/${editingUser.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
          body: JSON.stringify({
            username: editingUser.username,
            email: editingUser.email,
            role: editingUser.role,
          }),
        },
      );

      const responseData = await response.json();

      if (!response.ok) {
        throw new Error(
          responseData.message || "Failed to update user account.",
        );
      }

      // Display success notification.
      setNotification({
        type: "success",
        message: "User account updated successfully.",
      });

      setEditingUser(null);
      await fetchUsers();
    } catch (error) {
      // Display error notification.
      setNotification({
        type: "error",
        message: error.message,
      });
    } finally {
      setSaving(false);
    }
  };
  // Reset the password of an existing user account.
  const handleResetPassword = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      const response = await fetch(
        `http://localhost:8080/api/users/${resettingUser.id}/reset-password`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
          body: JSON.stringify({
            newPassword: newPassword,
          }),
        },
      );

      if (!response.ok) {
        const responseData = await response.json();
        throw new Error(responseData.message || "Failed to reset password.");
      }

      // Display success notification.
      setNotification({
        type: "success",
        message: "Password reset successfully.",
      });

      setResettingUser(null);
      setNewPassword("");
    } catch (error) {
      // Display error notification.
      setNotification({
        type: "error",
        message: error.message,
      });
    } finally {
      setSaving(false);
    }
  };
  // Activate or deactivate a user account after confirmation.
  const handleToggleStatus = async () => {
    if (!statusChangingUser) return;

    const user = statusChangingUser;
    const action = user.active ? "deactivate" : "activate";
    const actionLabel = user.active ? "Deactivate" : "Activate";

    try {
      const response = await fetch(
        `http://localhost:8080/api/users/${user.id}/${action}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        },
      );

      if (!response.ok) {
        throw new Error(`Failed to ${actionLabel.toLowerCase()} user account.`);
      }

      // Close confirmation modal.
      setStatusChangingUser(null);

      // Display success notification.
      setNotification({
        type: "success",
        message: `User account "${user.username}" has been ${
          action === "deactivate" ? "deactivated" : "activated"
        } successfully.`,
      });

      // Refresh the account list.
      await fetchUsers();
    } catch (error) {
      setNotification({
        type: "error",
        message: error.message,
      });
    }
  };
  return (
    <div className="container-fluid">
      {/* User Account Page Header */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h4 className="mb-1">User Accounts</h4>
          <p className="text-muted mb-0">
            Manage system users, access roles, and account security.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            setShowCreateForm(true);
            setEditingUser(null);
            setResettingUser(null);
          }}
        >
          <i className="bi bi-plus-lg me-2"></i>
          Add User
        </button>
      </div>
      {/* Reset Password Form */}
      {resettingUser && (
        <div className="card shadow-sm mb-4">
          <div className="card-body">
            <h5 className="card-title mb-3">
              Reset Password: {resettingUser.username}
            </h5>

            <form onSubmit={handleResetPassword}>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label">New Password</label>
                  <input
                    type="password"
                    className="form-control"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Minimum 8 characters"
                    minLength={8}
                    required
                  />
                </div>

                <div className="col-12">
                  <button
                    type="submit"
                    className="btn btn-warning me-2"
                    disabled={saving}
                  >
                    {saving ? "Resetting..." : "Reset Password"}
                  </button>

                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => {
                      setResettingUser(null);
                      setNewPassword("");
                    }}
                    disabled={saving}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Edit User Account Form */}
      {editingUser && (
        <div className="card shadow-sm mb-4">
          <div className="card-body">
            <h5 className="card-title mb-3">Edit User Account</h5>

            <form onSubmit={handleUpdateUser}>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label">Username</label>
                  <input
                    type="text"
                    className="form-control"
                    value={editingUser.username}
                    onChange={(e) =>
                      setEditingUser({
                        ...editingUser,
                        username: e.target.value,
                      })
                    }
                    required
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label">Email</label>
                  <input
                    type="email"
                    className="form-control"
                    value={editingUser.email}
                    onChange={(e) =>
                      setEditingUser({ ...editingUser, email: e.target.value })
                    }
                    required
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label">Role</label>
                  <select
                    className="form-select"
                    value={editingUser.role}
                    onChange={(e) =>
                      setEditingUser({ ...editingUser, role: e.target.value })
                    }
                  >
                    <option value="EMPLOYEE">Employee</option>
                    <option value="MANAGER">Manager</option>
                  </select>
                </div>

                <div className="col-12">
                  <button
                    type="submit"
                    className="btn btn-primary me-2"
                    disabled={saving}
                  >
                    {saving ? "Saving..." : "Save Changes"}
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setEditingUser(null)}
                    disabled={saving}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
      {showCreateForm && !editingUser && !resettingUser && (
        <div className="card shadow-sm mb-4">
          <div className="card-body">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="card-title mb-0">Create User Account</h5>

              <button
                type="button"
                className="btn-close"
                aria-label="Close"
                onClick={() => setShowCreateForm(false)}
              ></button>
            </div>
            {/* New account form */}
            <form onSubmit={handleCreateUser}>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label">Username</label>
                  <input
                    type="text"
                    className="form-control"
                    name="username"
                    value={newUser.username}
                    onChange={handleChange}
                    placeholder="Enter username"
                    required
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label">Email</label>
                  <input
                    type="email"
                    className="form-control"
                    name="email"
                    value={newUser.email}
                    onChange={handleChange}
                    placeholder="Enter email address"
                    required
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label">Password</label>
                  <input
                    type="password"
                    className="form-control"
                    name="password"
                    value={newUser.password}
                    onChange={handleChange}
                    placeholder="Minimum 8 characters"
                    minLength={8}
                    required
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label">Role</label>
                  <select
                    className="form-select"
                    name="role"
                    value={newUser.role}
                    onChange={handleChange}
                  >
                    <option value="EMPLOYEE">Employee</option>
                    <option value="MANAGER">Manager</option>
                  </select>
                </div>

                <div className="col-12">
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={saving}
                  >
                    {saving ? "Creating..." : "Create Account"}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* User Account Summary */}
      <div className="row g-3 mb-4">
        <div className="col-md-4">
          <div className="card shadow-sm border-0">
            <div className="card-body">
              <div className="d-flex align-items-center">
                <div className="rounded bg-primary bg-opacity-10 p-3 me-3">
                  <i className="bi bi-people fs-4 text-primary"></i>
                </div>
                <div>
                  <h4 className="mb-0">{users.length}</h4>
                  <small className="text-muted">Total Accounts</small>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card shadow-sm border-0">
            <div className="card-body">
              <div className="d-flex align-items-center">
                <div className="rounded bg-success bg-opacity-10 p-3 me-3">
                  <i className="bi bi-person-check fs-4 text-success"></i>
                </div>
                <div>
                  <h4 className="mb-0">
                    {users.filter((user) => user.role === "EMPLOYEE").length}
                  </h4>
                  <small className="text-muted">Employee Accounts</small>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card shadow-sm border-0">
            <div className="card-body">
              <div className="d-flex align-items-center">
                <div className="rounded bg-warning bg-opacity-10 p-3 me-3">
                  <i className="bi bi-person-workspace fs-4 text-warning"></i>
                </div>
                <div>
                  <h4 className="mb-0">
                    {users.filter((user) => user.role === "MANAGER").length}
                  </h4>
                  <small className="text-muted">Manager Accounts</small>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Existing user accounts */}
      <div className="card shadow-sm">
        <div className="card-body">
          <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-3">
            <div>
              <h5 className="card-title mb-1">User Account List</h5>
              <small className="text-muted">
                Showing {filteredUsers.length} of {users.length} accounts
              </small>
            </div>
            <select
              className="form-select"
              style={{ maxWidth: "160px" }}
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
            >
              <option value="ALL">All Roles</option>
              <option value="HR">HR</option>
              <option value="MANAGER">Manager</option>
              <option value="EMPLOYEE">Employee</option>
            </select>
            <select
              className="form-select"
              style={{ maxWidth: "160px" }}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="ALL">All Status</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>
            <div className="input-group" style={{ maxWidth: "320px" }}>
              <span className="input-group-text">
                <i className="bi bi-search"></i>
              </span>

              <input
                type="text"
                className="form-control"
                placeholder="Search username or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          {loading ? (
            <p>Loading user accounts...</p>
          ) : filteredUsers.length === 0 ? (
            <p className="text-muted mb-0">
              {searchTerm
                ? "No matching user accounts found."
                : "No user accounts found."}
            </p>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle">
                <thead>
                  <tr>
                    <th>User ID</th>
                    <th>Username</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredUsers.map((user) => (
                    <tr key={user.id}>
                      <td>{user.id}</td>
                      <td>{user.username}</td>
                      <td>{user.email}</td>
                      <td>
                        <span className="badge bg-primary">{user.role}</span>
                      </td>
                      {/* Display account status. */}
                      <td>
                        <span
                          className={`badge ${user.active ? "bg-success" : "bg-danger"}`}
                        >
                          {user.active ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td>
                        {user.role !== "HR" && (
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-primary"
                            onClick={() => handleEditClick(user)}
                          >
                            <i className="bi bi-pencil-square me-1"></i>
                            Edit
                          </button>
                        )}
                        {user.role !== "HR" && (
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-warning ms-2"
                            onClick={() => {
                              // Close other forms before opening Reset Password.
                              setShowCreateForm(false);
                              setEditingUser(null);
                              setResettingUser(user);
                              setNewPassword("");
                            }}
                          >
                            <i className="bi bi-key me-1"></i>
                            Reset Password
                          </button>
                        )}
                        {/* Activate or deactivate the account. */}
                        {user.role !== "HR" && (
                          <button
                            type="button"
                            className={`btn btn-sm ms-2 ${
                              user.active
                                ? "btn-outline-danger"
                                : "btn-outline-success"
                            }`}
                           onClick={() => setStatusChangingUser(user)}
                          >
                            <i
                              className={`bi ${user.active ? "bi-person-x" : "bi-person-check"} me-1`}
                            ></i>
                            {user.active ? "Deactivate" : "Activate"}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
            {/* Confirm Activate or Deactivate Modal */}
      {statusChangingUser && (
        <div
          className="modal d-block"
          tabIndex="-1"
          style={{ backgroundColor: "rgba(0, 0, 0, 0.5)" }}
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">
                  {statusChangingUser.active
                    ? "Deactivate User Account"
                    : "Activate User Account"}
                </h5>

                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setStatusChangingUser(null)}
                  aria-label="Close"
                ></button>
              </div>

              <div className="modal-body">
                Are you sure you want to{" "}
                <strong>
                  {statusChangingUser.active ? "deactivate" : "activate"}
                </strong>{" "}
                the account{" "}
                <strong>{statusChangingUser.username}</strong>?
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setStatusChangingUser(null)}
                >
                  Cancel
                </button>

                <button
                  type="button"
                  className={`btn ${
                    statusChangingUser.active
                      ? "btn-danger"
                      : "btn-success"
                  }`}
                  onClick={handleToggleStatus}
                >
                  Confirm{" "}
                  {statusChangingUser.active ? "Deactivate" : "Activate"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default UserAccountList;
