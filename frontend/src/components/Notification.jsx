import { useEffect } from "react";

// Reusable notification component
function Notification({ notification, onClose }) {
  // Automatically close notification after 4 seconds
  useEffect(() => {
    if (!notification) return;

    const timer = setTimeout(() => {
      onClose();
    }, 4000);

    return () => clearTimeout(timer);
  }, [notification, onClose]);

  // Do not display anything when there is no notification
  if (!notification) return null;

  // Set Bootstrap alert style based on notification type
  const alertClass = {
    success: "alert-success",
    error: "alert-danger",
    info: "alert-info",
    warning: "alert-warning",
  };

  return (
    <div
    className={`alert ${alertClass[notification.type] || 'alert-info'} alert-dismissible fade show shadow-sm`}
    role="alert"
    style={{
        position: 'fixed',
        top: '85px',
        right: '25px',
        zIndex: 9999,
        minWidth: '320px',
        maxWidth: '450px',
    }}
>
      {notification.type === "success" && (
        <i className="bi bi-check-circle-fill me-2"></i>
      )}

      {notification.type === "error" && (
        <i className="bi bi-exclamation-circle-fill me-2"></i>
      )}

      {notification.type === "info" && (
        <i className="bi bi-info-circle-fill me-2"></i>
      )}

      {notification.message}

      <button
        type="button"
        className="btn-close"
        onClick={onClose}
        aria-label="Close"
      ></button>
    </div>
  );
}

export default Notification;
