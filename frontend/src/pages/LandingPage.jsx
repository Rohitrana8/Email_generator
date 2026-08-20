import React from "react";

export function LandingPage({ onLogin, onRegister }) {
return ( <div className="landing-page"> <nav className="landing-navbar">
<div
className="landing-brand"
onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
> <div className="brand-icon">✦</div> <span>MailMind</span> </div>

```
    <div className="landing-nav-links">
      <a href="#features">Features</a>
      <a href="#how-it-works">How It Works</a>
      <a href="#about">About</a>
    </div>

    <div className="landing-auth-buttons">
      <button className="landing-login" onClick={onLogin}>
        Login
      </button>

      <button className="landing-register" onClick={onRegister}>
        Get Started
      </button>
    </div>
  </nav>

  <section className="landing-hero">
    <div className="hero-badge">
      <span className="pulse"></span>
      AI-POWERED EMAIL WRITING
    </div>

    <h1>
      Write better emails.
      <br />
      <span>In seconds, not minutes.</span>
    </h1>

    <p>
      MailMind transforms your thoughts into clear, professional and
      personalized emails using AI.
    </p>

    <div className="hero-buttons">
      <button className="hero-primary" onClick={onRegister}>
        Start Writing Free <span>→</span>
      </button>

      <button
        className="hero-secondary"
        onClick={() =>
          document
            .getElementById("how-it-works")
            ?.scrollIntoView({ behavior: "smooth" })
        }
      >
        Learn How It Works
      </button>
    </div>

    <div className="hero-note">
      🔒 Secure authentication · ⚡ Generate emails in seconds
    </div>
  </section>

  <section id="features" className="landing-section">
    <div className="section-heading">
      <span className="small-label">POWERFUL FEATURES</span>

      <h2>
        Everything you need to
        <br />
        write better emails.
      </h2>

      <p>
        MailMind takes the difficulty out of writing emails and lets AI
        handle the wording.
      </p>
    </div>

    <div className="feature-grid">
      <div className="feature-card">
        <div className="feature-icon">✦</div>
        <h3>AI Email Generation</h3>
        <p>
          Describe what you want to say and MailMind creates a complete,
          polished email for you.
        </p>
      </div>

      <div className="feature-card">
        <div className="feature-icon">◈</div>
        <h3>Multiple Tones</h3>
        <p>
          Choose Professional, Friendly, Formal or Casual depending on
          who you are writing to.
        </p>
      </div>

      <div className="feature-card">
        <div className="feature-icon">⌁</div>
        <h3>Flexible Length</h3>
        <p>
          Generate short, medium or detailed emails based on what your
          situation requires.
        </p>
      </div>

      <div className="feature-card">
        <div className="feature-icon">◷</div>
        <h3>Email History</h3>
        <p>
          Keep track of previously generated emails and quickly open them
          whenever you need.
        </p>
      </div>

      <div className="feature-card">
        <div className="feature-icon">🔐</div>
        <h3>JWT Authentication</h3>
        <p>
          Your MailMind account is protected using token-based
          authentication.
        </p>
      </div>

      <div className="feature-card">
        <div className="feature-icon">📋</div>
        <h3>One-Click Copy</h3>
        <p>
          Copy your generated email instantly and paste it into Gmail,
          Outlook or any other email application.
        </p>
      </div>
    </div>
  </section>

  <section id="how-it-works" className="how-section">
    <div className="section-heading">
      <span className="small-label">HOW IT WORKS</span>

      <h2>
        From idea to email
        <br />
        in three simple steps.
      </h2>
    </div>

    <div className="steps-grid">
      <div className="step-card">
        <div className="step-number">01</div>

        <h3>Describe your situation</h3>

        <p>
          Tell MailMind who you are writing to and what you want to
          communicate.
        </p>
      </div>

      <div className="step-card">
        <div className="step-number">02</div>

        <h3>Choose your style</h3>

        <p>
          Select your preferred tone and email length.
        </p>
      </div>

      <div className="step-card">
        <div className="step-number">03</div>

        <h3>Generate and send</h3>

        <p>
          MailMind creates your polished email. Copy it and send it
          wherever you need.
        </p>
      </div>
    </div>
  </section>

  <section id="about" className="about-section">
    <div className="about-content">
      <span className="small-label">ABOUT MAILMIND</span>

      <h2>
        Your personal AI
        <br />
        email assistant.
      </h2>

      <p>
        Writing an email shouldn't take 20 minutes just because you can't
        find the right words.
      </p>

      <p>
        MailMind helps students, professionals and anyone who needs to
        communicate clearly turn simple ideas into well-written emails.
      </p>

      <button className="hero-primary" onClick={onRegister}>
        Create Your Free Account <span>→</span>
      </button>
    </div>
  </section>

  <section className="landing-cta">
    <div className="cta-icon">✦</div>

    <h2>
      Stop struggling with
      <br />
      what to write.
    </h2>

    <p>
      Let MailMind turn your thoughts into the perfect email.
    </p>

    <button className="hero-primary" onClick={onRegister}>
      Get Started with MailMind <span>→</span>
    </button>
  </section>

  <footer className="landing-footer">
    <div className="footer-brand">
      <div className="brand-icon">✦</div>
      MailMind
    </div>

    <p>AI-powered email writing, made simple.</p>

    <span>© 2026 MailMind</span>
  </footer>
</div>


);
}
