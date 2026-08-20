import { useAuth } from "../../contexts/AuthContext.jsx";

export function Navbar({ page, setPage }) {
  const { user, logout } = useAuth();

  return (
    <nav className="navbar">
      <button className="brand" onClick={() => setPage("generator")}>
        <div className="brand-icon">✦</div>
        <span>MailMind</span>
      </button>

      <div className="nav-center">
        <button
          onClick={() => setPage("generator")}
          className={page === "generator" ? "nav-active" : ""}
        >
          Generator
        </button>
        <button
          onClick={() => setPage("history")}
          className={page === "history" ? "nav-active" : ""}
        >
          History
        </button>
      </div>

      <div className="user-menu">
        <span>Hi, {user?.name}</span>
        <button onClick={logout}>Logout</button>
      </div>
    </nav>
  );
}