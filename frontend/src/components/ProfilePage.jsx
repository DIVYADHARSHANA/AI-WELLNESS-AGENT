import { useState } from "react";

export default function ProfilePage({ user, onSave, onPasswordChange, theme, onThemeToggle }) {
  const [name, setName] = useState(user?.name || "");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [status, setStatus] = useState("");

  const handleProfileSubmit = async (event) => {
    event.preventDefault();
    setStatus("saving");
    await onSave?.(name);
    setStatus("saved");
  };

  const handlePasswordSubmit = async (event) => {
    event.preventDefault();
    setStatus("saving");
    await onPasswordChange?.(currentPassword, newPassword);
    setCurrentPassword("");
    setNewPassword("");
    setStatus("saved");
  };

  return (
    <div className="page-card">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Profile</p>
          <h2>Your account</h2>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <h3>Name</h3>
          <div className="stat-value">{user?.name || "—"}</div>
          <p>Display name</p>
        </div>
        <div className="stat-card">
          <h3>Email</h3>
          <div className="stat-value">{user?.email || "—"}</div>
          <p>Sign-in email</p>
        </div>
      </div>

      <div className="page-card">
        <h3>Theme</h3>
        <button type="button" className="secondary" onClick={onThemeToggle}>
          Switch to {theme === "light" ? "dark" : "light"} mode
        </button>
      </div>

      <div className="page-card">
        <h3>Edit name</h3>
        <form onSubmit={handleProfileSubmit}>
          <label>Name</label>
          <input value={name} onChange={(event) => setName(event.target.value)} />
          <button type="submit">Save name</button>
        </form>
      </div>

      <div className="page-card">
        <h3>Change password</h3>
        <form onSubmit={handlePasswordSubmit}>
          <label>Current password</label>
          <input type="password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} />
          <label>New password</label>
          <input type="password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} />
          <button type="submit">Update password</button>
        </form>
      </div>

      {status === "saved" && <p className="success">Changes saved.</p>}
    </div>
  );
}
