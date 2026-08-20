import { Button } from "../ui/Button.jsx";

export function OutputPanel({
  generatedEmail,
  tone,
  length,
  onCopy,
  copied,
  onClear,
}) {
  return (
    <div className="panel">
      <div className="panel-heading">
        <div>
          <span className="small-label">STEP 02</span>
          <h2>Your polished email</h2>
        </div>
        <div className="status">
          <span></span>
          {generatedEmail ? "Ready" : "Waiting"}
        </div>
      </div>

      <div className="email-preview">
        {generatedEmail ? (
          <>
            <div className="email-top">
              <div className="mail-icon">✉</div>
              <div>
                <div className="email-title">Generated Email</div>
                <div className="email-subtitle">
                  {tone} · {length}
                </div>
              </div>
            </div>
            <pre className="email-content">{generatedEmail}</pre>
          </>
        ) : (
          <div className="empty">
            <div className="empty-icon">✦</div>
            <h3>Your email will appear here</h3>
            <p>
              Add your message details and click Generate Email.
            </p>
          </div>
        )}
      </div>

      <div className="output-actions">
        <Button
          className="copy-button"
          disabled={!generatedEmail}
          onClick={onCopy}
        >
          {copied ? "✓ Copied!" : "📋 Copy Email"}
        </Button>
        <Button className="clear-button" onClick={onClear}>
          Clear
        </Button>
      </div>
    </div>
  );
}