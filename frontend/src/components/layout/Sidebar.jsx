function Sidebar({
  activePage,
  setActivePage,
  isMobileSidebarOpen,
  setIsMobileSidebarOpen,
}) {
  // Sidebar navigation menu
  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: "bi-grid" },
    { id: "employees", label: "Employees", icon: "bi-people" },
    { id: "departments", label: "Departments", icon: "bi-building" },
    { id: "attendance", label: "Attendance", icon: "bi-calendar-check" },
    { id: "settings", label: "Settings", icon: "bi-gear" },
  ];

  return (
    <>
      {/* Dark overlay behind the mobile sidebar */}
      {isMobileSidebarOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setIsMobileSidebarOpen(false)}
        ></div>
      )}

      {/* Main sidebar */}
      <aside
        className={`sidebar ${
          isMobileSidebarOpen ? "sidebar-mobile-open" : ""
        }`}
      >
        {/* Sidebar brand and close button */}
        <div className="sidebar-brand">
          <div>
            <h4>EMS</h4>
            <span>Employee Management</span>
          </div>

          {/* Close button for mobile */}
          <button
            type="button"
            className="sidebar-close-btn"
            aria-label="Close menu"
            onClick={() => setIsMobileSidebarOpen(false)}
          >
            <i className="bi bi-x-lg"></i>
          </button>
        </div>

        {/* Sidebar navigation */}
        <nav className="sidebar-nav">
          {menuItems.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`sidebar-link ${
                activePage === item.id ? "active" : ""
              }`}
              onClick={() => {
                // Change active page
                setActivePage(item.id);

                // Close sidebar after selecting a menu
                setIsMobileSidebarOpen(false);
              }}
            >
              <i className={`bi ${item.icon}`}></i>
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
      </aside>
    </>
  );
}

export default Sidebar;
