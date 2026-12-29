function Header({ title, username, onLogout, onMenuClick }) {
  return (
    <header className="main-header">
      {/* Header title and mobile menu button */}
      <div className="d-flex align-items-center gap-3">
        {/* Hamburger button for mobile */}
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
        >
          <i className="bi bi-list"></i>
        </button>

        {/* Page title */}
        <div>
          <h4>{title}</h4>
          <p>Welcome back, {username}!</p>
        </div>
      </div>

      {/* User information and logout */}
      <div className="header-user">
        <span className="user-name">{username}</span>

        <button
          type="button"
          className="btn btn-outline-danger btn-sm"
          onClick={onLogout}
        >
          <i className="bi bi-box-arrow-right me-1"></i>
          Logout
        </button>
      </div>
    </header>
  );
}

export default Header;
