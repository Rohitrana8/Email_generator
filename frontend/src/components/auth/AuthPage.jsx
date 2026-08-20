import { useState } from "react";
import { LoginForm } from "./LoginForm.jsx";
import { RegisterForm } from "./RegisterForm.jsx";

export function AuthPage({ onBack }) {
  const [mode, setMode] = useState("login");

  return (
    <div className="auth-page">
      <button className="back-to-home" onClick={onBack}>
        ← Back to MailMind
      </button>

      <div className="auth-card">
        <div className="auth-logo">✦</div>
        <h1>MailMind</h1>
        <p className="auth-subtitle">AI-powered email writing</p>

        <div className="auth-tabs">
          <button
            className={mode === "login" ? "active" : ""}
            onClick={() => setMode("login")}
          >
            Login
          </button>
          <button
            className={mode === "register" ? "active" : ""}
            onClick={() => setMode("register")}
          >
            Register
          </button>
        </div>

        {mode === "login" ? (
          <LoginForm onSwitchToRegister={() => setMode("register")} />
        ) : (
          <RegisterForm onSwitchToLogin={() => setMode("login")} />
        )}

        <p className="auth-footer">
          Your account is secured with password hashing and JWT authentication.
        </p>
      </div>
    </div>
  );
}