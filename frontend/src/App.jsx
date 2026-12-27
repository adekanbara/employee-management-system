
import { useState, useEffect } from 'react'
import './App.css'

const API_URL = 'http://localhost:8080/api'

const INITIAL_EMPLOYEE = {
  firstName: '',
  lastName: '',
  email: '',
  phoneNumber: '',
  jobTitle: '',
  salary: '',
  hireDate: '',
  department: '',
}

function App() {
  // Authentication states
  const [username, setUsername] = useState(
    localStorage.getItem('username') || ''
  )
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isLoggedIn, setIsLoggedIn] = useState(
    !!localStorage.getItem('token')
  )

  // Employee states
  const [employees, setEmployees] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [showEmployeeForm, setShowEmployeeForm] = useState(false)
  const [loadingEmployees, setLoadingEmployees] = useState(false)
  const [savingEmployee, setSavingEmployee] = useState(false)
  const [newEmployee, setNewEmployee] = useState(INITIAL_EMPLOYEE)
  const [editingEmployeeId, setEditingEmployeeId] = useState(null)
  const [savingEdit, setSavingEdit] = useState(false)

  // Filter employees based on multiple criteria
  const filteredEmployees = employees.filter((employee) => {
    const search = searchTerm.trim().toLowerCase()

    const searchableText = [
      employee.employeeId,
      employee.firstName,
      employee.lastName,
      employee.email,
      employee.phoneNumber,
      employee.jobTitle,
      employee.salary,
      employee.department,
    ]

    return searchableText.some((value) =>
      String(value ?? '').toLowerCase().includes(search)
    )
  })

  // Format salary as Indonesian Rupiah
  const formatSalary = (salary) => {
    if (salary === null || salary === undefined || salary === '') {
      return '-'
    }

    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(salary)
  }

  // Fetch employee data
  const fetchEmployees = async () => {
    setLoadingEmployees(true)

    try {
      const response = await fetch(`${API_URL}/employees`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      })

      if (!response.ok) {
        throw new Error('Gagal mengambil data karyawan')
      }

      const data = await response.json()
      setEmployees(data)
    } catch (error) {
      console.error('Fetch Employees Error:', error)
      alert('Gagal memuat data karyawan.')
    } finally {
      setLoadingEmployees(false)
    }
  }

  // Load employees after login
  useEffect(() => {
    if (isLoggedIn) {
      fetchEmployees()
    }
  }, [isLoggedIn])

  // Handle login
  const handleLogin = async (e) => {
    e.preventDefault()

    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username,
          password,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        alert('Login gagal. Periksa username dan password.')
        return
      }

      localStorage.setItem('token', data.token)
      localStorage.setItem('username', data.username)

      setUsername(data.username)
      setIsLoggedIn(true)
    } catch (error) {
      console.error('Login Error:', error)
      alert('Tidak dapat terhubung ke server.')
    }
  }

  // Handle logout
  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('username')

    setIsLoggedIn(false)
    setUsername('')
    setPassword('')
    setEmployees([])
    setShowEmployeeForm(false)
    setEditingEmployeeId(null)
    setNewEmployee(INITIAL_EMPLOYEE)
  }

  // Handle employee input changes
  const handleEmployeeChange = (e) => {
    const { name, value } = e.target

    setNewEmployee((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  // Open employee edit form
  const handleEditClick = (employee) => {
    setEditingEmployeeId(employee.employeeId)

    setNewEmployee({
      firstName: employee.firstName || '',
      lastName: employee.lastName || '',
      email: employee.email || '',
      phoneNumber: employee.phoneNumber || '',
      jobTitle: employee.jobTitle || '',
      salary: employee.salary ?? '',
      hireDate: employee.hireDate || '',
      department: employee.department || '',
    })

    setShowEmployeeForm(true)
  }

  // Handle add employee
  const handleAddEmployee = async (e) => {
    e.preventDefault()
    setSavingEmployee(true)

    const employeeData = {
      ...newEmployee,
      salary:
        newEmployee.salary === ''
          ? null
          : Number(newEmployee.salary),
    }

    try {
      const response = await fetch(`${API_URL}/employees`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify(employeeData),
      })

      if (!response.ok) {
        const errorText = await response.text()
        console.error('Add Employee Error:', errorText)

        alert(
          'Gagal menambahkan karyawan. Periksa data dan pastikan email belum digunakan.'
        )
        return
      }

      alert('Karyawan berhasil ditambahkan!')

      setNewEmployee(INITIAL_EMPLOYEE)
      setShowEmployeeForm(false)

      await fetchEmployees()
    } catch (error) {
      console.error('Add Employee Error:', error)
      alert('Tidak dapat terhubung ke server.')
    } finally {
      setSavingEmployee(false)
    }
  }

  // Handle update employee
  const handleUpdateEmployee = async (e) => {
    e.preventDefault()
    setSavingEdit(true)

    const employeeData = {
      ...newEmployee,
      salary:
        newEmployee.salary === ''
          ? null
          : Number(newEmployee.salary),
    }

    try {
      const response = await fetch(
        `${API_URL}/employees/${editingEmployeeId}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
          body: JSON.stringify(employeeData),
        }
      )

      if (!response.ok) {
        const errorText = await response.text()
        console.error('Update Employee Error:', errorText)

        alert('Gagal memperbarui data karyawan.')
        return
      }

      alert('Data karyawan berhasil diperbarui!')

      setEditingEmployeeId(null)
      setNewEmployee(INITIAL_EMPLOYEE)
      setShowEmployeeForm(false)

      await fetchEmployees()
    } catch (error) {
      console.error('Update Employee Error:', error)
      alert('Tidak dapat terhubung ke server.')
    } finally {
      setSavingEdit(false)
    }
  }

  // Handle delete employee
  const handleDeleteEmployee = async (employeeId) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this employee?'
    )

    if (!confirmed) {
      return
    }

    try {
      const response = await fetch(
        `${API_URL}/employees/${employeeId}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        }
      )

      if (!response.ok) {
        alert('Gagal menghapus data karyawan.')
        return
      }

      alert('Karyawan berhasil dihapus!')

      await fetchEmployees()
    } catch (error) {
      console.error('Delete Employee Error:', error)
      alert('Tidak dapat terhubung ke server.')
    }
  }

  // Login Page
  if (!isLoggedIn) {
    return (
      <div className="login-page">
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
                  type={showPassword ? 'text' : 'password'}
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
                  {showPassword ? 'Hide' : 'Show'}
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

            <p className="login-footer">
              © 2026 Employee Management System
            </p>
          </div>
        </div>
      </div>
    )
  }

  // Dashboard Page
  return (
    <div className="d-flex min-vh-100 bg-light">
      {/* Sidebar */}
      <aside
        className="bg-dark text-white p-4"
        style={{ width: '250px' }}
      >
        <div className="d-flex align-items-center gap-3 mb-2">
          <div className="dashboard-logo">
            <i className="bi bi-people-fill"></i>
          </div>

          <div>
            <h3 className="fw-bold mb-0">EMS</h3>
            <small className="text-secondary">
              Employee Management
            </small>
          </div>
        </div>

        <hr className="border-secondary my-4" />

        <nav className="nav flex-column gap-2">
          <a
            className="nav-link active text-white bg-primary rounded"
            href="#dashboard"
          >
            <i className="bi bi-grid me-2"></i>
            Dashboard
          </a>

          <a className="nav-link text-white" href="#employees">
            <i className="bi bi-people me-2"></i>
            Employees
          </a>

          <a className="nav-link text-white" href="#departments">
            <i className="bi bi-building me-2"></i>
            Departments
          </a>

          <a className="nav-link text-white" href="#attendance">
            <i className="bi bi-calendar-check me-2"></i>
            Attendance
          </a>

          <a className="nav-link text-white" href="#settings">
            <i className="bi bi-gear me-2"></i>
            Settings
          </a>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-grow-1 p-4">
        {/* Header */}
        <header className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h2 className="fw-bold mb-1">Dashboard</h2>
            <p className="text-secondary mb-0">
              Welcome back, {username}!
            </p>
          </div>

          <div className="d-flex align-items-center gap-3">
            <div className="d-flex align-items-center gap-2">
              <i className="bi bi-person-circle fs-3 text-primary"></i>

              <div>
                <strong>{username}</strong>
                <div className="small text-secondary">
                  Administrator
                </div>
              </div>
            </div>

            <button
              className="btn btn-outline-danger btn-sm"
              onClick={handleLogout}
            >
              <i className="bi bi-box-arrow-right me-1"></i>
              Logout
            </button>
          </div>
        </header>

        {/* Dashboard Statistics */}
        <div className="row g-4">
          <div className="col-md-6 col-xl-3">
            <div className="card border-0 shadow-sm p-3">
              <div className="text-secondary">
                Total Employees
              </div>

              <h2 className="fw-bold mt-2 mb-0">
                {loadingEmployees ? '...' : employees.length}
              </h2>

              <i className="bi bi-people fs-3 text-primary mt-2"></i>
            </div>
          </div>

          <div className="col-md-6 col-xl-3">
            <div className="card border-0 shadow-sm p-3">
              <div className="text-secondary">
                Departments
              </div>

              <h2 className="fw-bold mt-2 mb-0">0</h2>

              <i className="bi bi-building fs-3 text-success mt-2"></i>
            </div>
          </div>

          <div className="col-md-6 col-xl-3">
            <div className="card border-0 shadow-sm p-3">
              <div className="text-secondary">
                Present Today
              </div>

              <h2 className="fw-bold mt-2 mb-0">0</h2>

              <i className="bi bi-calendar-check fs-3 text-info mt-2"></i>
            </div>
          </div>

          <div className="col-md-6 col-xl-3">
            <div className="card border-0 shadow-sm p-3">
              <div className="text-secondary">
                Pending Requests
              </div>

              <h2 className="fw-bold mt-2 mb-0">0</h2>

              <i className="bi bi-clock-history fs-3 text-warning mt-2"></i>
            </div>
          </div>
        </div>

        {/* Employee List */}
        <div
          id="employees"
          className="card border-0 shadow-sm mt-4 p-4"
        >
          <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-3">
            <h5 className="fw-bold mb-0">Employee List</h5>

            <div className="input-group" style={{ width: '280px' }}>
              <span className="input-group-text bg-white">
                <i className="bi bi-search"></i>
              </span>

              <input
                type="text"
                className="form-control"
                placeholder="Search employees..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <button
              className="btn btn-primary"
              onClick={() => {
                setEditingEmployeeId(null)
                setNewEmployee(INITIAL_EMPLOYEE)
                setShowEmployeeForm(!showEmployeeForm)
              }}
            >
              <i className="bi bi-plus-lg me-2"></i>
              {showEmployeeForm ? 'Close Form' : 'Add Employee'}
            </button>
          </div>

          {/* Add / Edit Employee Form */}
          {showEmployeeForm && (
            <div className="card bg-light border-0 p-4 mb-4">
              <h5 className="fw-bold mb-1">
                {editingEmployeeId ? 'Edit Employee' : 'Add New Employee'}
              </h5>

              <p className="text-secondary mb-4">
                {editingEmployeeId
                  ? 'Update the employee information below.'
                  : 'Enter the employee information below.'}
              </p>

              <form
                onSubmit={
                  editingEmployeeId
                    ? handleUpdateEmployee
                    : handleAddEmployee
                }
              >
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label">
                      First Name *
                    </label>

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
                    <label className="form-label">
                      Last Name *
                    </label>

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
                    <label className="form-label">
                      Email *
                    </label>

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
                    <label className="form-label">
                      Phone Number *
                    </label>

                    <input
                      type="tel"
                      name="phoneNumber"
                      className="form-control"
                      value={newEmployee.phoneNumber}
                      onChange={handleEmployeeChange}
                      maxLength="20"
                      required
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label">
                      Job Title *
                    </label>

                    <input
                      type="text"
                      name="jobTitle"
                      className="form-control"
                      value={newEmployee.jobTitle}
                      onChange={handleEmployeeChange}
                      maxLength="100"
                      required
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label">
                      Department *
                    </label>

                    <input
                      type="text"
                      name="department"
                      className="form-control"
                      value={newEmployee.department}
                      onChange={handleEmployeeChange}
                      maxLength="100"
                      required
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label">
                      Salary *
                    </label>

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
                    <label className="form-label">
                      Hire Date *
                    </label>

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

                <div className="d-flex gap-2 mt-4">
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
                        {editingEmployeeId
                          ? 'Update Employee'
                          : 'Save Employee'}
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    disabled={savingEmployee || savingEdit}
                    onClick={() => {
                      setShowEmployeeForm(false)
                      setEditingEmployeeId(null)
                      setNewEmployee(INITIAL_EMPLOYEE)
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Employee Table */}
          {loadingEmployees ? (
            <p>Loading employees...</p>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle">
                <thead className="table-light">
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Job Title</th>
                    <th>Email</th>
                    <th>Phone Number</th>
                    <th>Salary</th>
                    <th>Department</th>
                    <th>Hire Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredEmployees.length === 0 ? (
                    <tr>
                      <td
                        colSpan="9"
                        className="text-center text-secondary py-4"
                      >
                        {employees.length === 0
                          ? 'No employees found.'
                          : 'No matching employees found.'}
                      </td>
                    </tr>
                  ) : (
                    filteredEmployees.map((employee) => (
                      <tr key={employee.employeeId}>
                        <td>{employee.employeeId}</td>

                        <td>
                          {employee.firstName} {employee.lastName}
                        </td>

                        <td>{employee.jobTitle}</td>

                        <td>{employee.email}</td>

                        <td>{employee.phoneNumber || '-'}</td>

                        <td className="text-nowrap fw-semibold">
                          {formatSalary(employee.salary)}
                        </td>

                        <td>{employee.department || '-'}</td>

                        <td>{employee.hireDate}</td>

                        <td>
                          <div className="d-flex gap-2">
                            <button
                              className="btn btn-sm btn-outline-primary"
                              onClick={() => handleEditClick(employee)}
                            >
                              <i className="bi bi-pencil-square me-1"></i>
                              Edit
                            </button>

                            <button
                              className="btn btn-sm btn-outline-danger"
                              onClick={() =>
                                handleDeleteEmployee(employee.employeeId)
                              }
                            >
                              <i className="bi bi-trash me-1"></i>
                              Delete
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
        </div>
      </main>
    </div>
  )
}

export default App
