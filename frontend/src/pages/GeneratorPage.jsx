import { useState } from "react";
import { useAuth } from "../contexts/AuthContext.jsx";
import { api } from "../services/api.js";
import { InputPanel } from "../components/generator/InputPanel.jsx";
import { OutputPanel } from "../components/generator/OutputPanel.jsx";

export function GeneratorPage() {
  const { user } = useAuth();
  const [recipient, setRecipient] = useState("");
  const [purpose, setPurpose] = useState("");
  const [tone, setTone] = useState("Professional");
  const [length, setLength] = useState("Medium");
  const [generatedEmail, setGeneratedEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const generateEmail = async () => {
    if (!purpose.trim()) {
      setError("Please describe what your email is about.");
      return;
    }

    setLoading(true);
    setError("");
    setCopied(false);

    try {
      const data = await api.generateEmail({
        recipient: recipient.trim() || "there",
        purpose: purpose.trim(),
        tone,
        length,
      });

      setGeneratedEmail(data.email);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const copyEmail = async () => {
    if (!generatedEmail) return;

    try {
      await navigator.clipboard.writeText(generatedEmail);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Unable to copy the email.");
    }
  };

  const clearAll = () => {
    setGeneratedEmail("");
    setPurpose("");
    setRecipient("");
    setError("");
  };

  return (
    <main>
      <section className="hero">
        <div className="hero-badge">
          <span className="pulse"></span>
          AI EMAIL GENERATOR
        </div>
        <h1>
          Say it better.
          <br />
          <span>Write it smarter.</span>
        </h1>
        <p>
          Turn your thoughts into clear, professional emails in seconds
          with the power of AI.
        </p>
      </section>

      <section className="generator-section">
        <div className="generator-grid">
          <InputPanel
            recipient={recipient}
            setRecipient={setRecipient}
            purpose={purpose}
            setPurpose={setPurpose}
            tone={tone}
            setTone={setTone}
            length={length}
            setLength={setLength}
            onGenerate={generateEmail}
            loading={loading}
            error={error}
            onClear={clearAll}
          />
          <OutputPanel
            generatedEmail={generatedEmail}
            tone={tone}
            length={length}
            onCopy={copyEmail}
            copied={copied}
            onClear={clearAll}
          />
        </div>
      </section>
    </main>
  );
}