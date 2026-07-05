import { useEffect, useMemo, useState } from "react";
import api from "./api";
import EntryForm from "./components/EntryForm";
import Dashboard from "./components/Dashboard";
import ScreenTimePage from "./components/ScreenTimePage";
import WellnessScorePage from "./components/WellnessScorePage";
import ChatPanel from "./components/ChatPanel";
import FeedAnalyzer from "./components/FeedAnalyzer";
import ProfilePage from "./components/ProfilePage";
import "./index.css";

const getStoredAuth = () => {
  try {
    const raw = localStorage.getItem("wellness-auth");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const getStoredTheme = () => {
  try {
    return localStorage.getItem("wellness-theme") || "light";
  } catch {
    return "light";
  }
};

const moodScore = (mood) => {
  const map = { happy: 5, calm: 4, neutral: 3, anxious: 2, sad: 1, angry: 2 };
  return map[mood?.toLowerCase()] ?? 3;
};

function AuthScreen({ onAuthSuccess }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const response = await api.post(endpoint, form);
      if (response.data?.token) {
        onAuthSuccess(response.data);
      }
    } catch (err) {
      setError(err?.response?.data?.error || "Authentication failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-card">
        <p className="eyebrow">AI wellness agent</p>
        <h1>Care for your mind, feed, and focus.</h1>
        <p>Track mood, reflect on your habits, and get gentle AI-guided support.</p>

        <div className="auth-toggle">
          <button type="button" className={mode === "login" ? "active" : "secondary"} onClick={() => setMode("login")}>Login</button>
          <button type="button" className={mode === "register" ? "active" : "secondary"} onClick={() => setMode("register")}>Register</button>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          {mode === "register" && (
            <>
              <label>Name</label>
              <input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Your name" required />
            </>
          )}
          <label>Email</label>
          <input type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="you@example.com" required />
          <label>Password</label>
          <input type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} placeholder="Choose a password" required />
          <button type="submit" disabled={loading}>{loading ? "Working..." : mode === "login" ? "Log in" : "Create account"}</button>
        </form>

        {error && <p className="error">{error}</p>}
      </div>
    </div>
  );
}

function App() {
  const [auth, setAuth] = useState(getStoredAuth);
  const [theme, setTheme] = useState(getStoredTheme);
  const [activePage, setActivePage] = useState("dashboard");
  const [entries, setEntries] = useState([]);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    if (auth?.token) {
      localStorage.setItem("wellness-auth", JSON.stringify(auth));
    } else {
      localStorage.removeItem("wellness-auth");
    }
  }, [auth]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("wellness-theme", theme);
  }, [theme]);

  useEffect(() => {
    if (!auth?.user?.id) return;

    api.get(`/api/entries/${auth.user.id}`)
      .then((response) => {
        const data = (response.data.entries || []).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        setEntries(data);
      })
      .catch((error) => {
        console.error(error);
      });
  }, [auth?.user?.id, refreshKey]);

  const latestEntry = entries[0];
  const moodTrendData = useMemo(() => {
    return entries
      .slice()
      .reverse()
      .map((entry) => ({
        date: new Date(entry.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric" }),
        score: moodScore(entry.mood),
        mood: entry.mood || "neutral",
      }));
  }, [entries]);

  const recentEntries = entries.slice(0, 5);

  const handleAuthSuccess = (payload) => {
    setAuth({ token: payload.token, user: payload.user });
    setActivePage("dashboard");
  };

  const handleLogout = () => {
    setAuth(null);
    setEntries([]);
    setActivePage("dashboard");
  };

  const handleThemeToggle = () => {
    setTheme((current) => (current === "light" ? "dark" : "light"));
  };

  const handleProfileSave = async (name) => {
    if (!auth?.user?.id) return;
    const response = await api.put("/api/auth/profile", { userId: auth.user.id, name });
    setAuth((current) => ({ ...current, user: { ...current.user, name: response.data.user.name } }));
  };

  const handlePasswordChange = async (currentPassword, newPassword) => {
    if (!auth?.user?.id) return;
    await api.put("/api/auth/password", { userId: auth.user.id, currentPassword, newPassword });
  };

  if (!auth?.token) {
    return <AuthScreen onAuthSuccess={handleAuthSuccess} />;
  }

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div>
          <p className="eyebrow">Wellness Hub</p>
          <h2>{auth.user?.name || "You"}</h2>
        </div>

        <nav className="nav-list">
          {[
            { id: "dashboard", label: "Dashboard" },
            { id: "tracker", label: "Mood Tracker" },
            { id: "screen-time", label: "Screen Time" },
            { id: "wellness", label: "Wellness Score" },
            { id: "chat", label: "AI Coach" },
            { id: "feed", label: "Feed Analyzer" },

            { id: "profile", label: "Profile" },
          ].map((item) => (
            <button key={item.id} type="button" className={activePage === item.id ? "nav-item active" : "nav-item"} onClick={() => setActivePage(item.id)}>
              {item.label}
            </button>
          ))}
        </nav>

        <button type="button" className="secondary logout" onClick={handleLogout}>Logout</button>
      </aside>

      <main className="main-panel">
        <header className="topbar">
          <div>
            <p className="eyebrow">Your wellness workspace</p>
            <h1>AI Social Media Wellness Agent</h1>
          </div>
          <button type="button" className="secondary" onClick={handleThemeToggle}>Switch to {theme === "light" ? "dark" : "light"} mode</button>
        </header>

        {activePage === "dashboard" && (
          <Dashboard
            userName={auth.user?.name || "friend"}
            latestEntry={latestEntry}
            recentEntries={recentEntries}
            moodTrendData={moodTrendData}
          />
        )}

        {activePage === "tracker" && <EntryForm userId={auth.user?.id} onSaved={() => setRefreshKey((value) => value + 1)} entries={entries} />}
        {activePage === "screen-time" && <ScreenTimePage logs={entries} />}
        {activePage === "wellness" && <WellnessScorePage logs={entries} userName={auth.user?.name || "friend"} userId={auth.user?.id} />}
        {activePage === "chat" && <ChatPanel />}
        {activePage === "feed" && <FeedAnalyzer />}
        {activePage === "profile" && (
          <ProfilePage
            user={auth.user}
            onSave={handleProfileSave}
            onPasswordChange={handlePasswordChange}
            theme={theme}
            onThemeToggle={handleThemeToggle}
          />
        )}
      </main>
    </div>
  );
}

export default App;