import { useState } from "react";
import { Input, Textarea, Select } from "../ui/Input.jsx";
import { Button } from "../ui/Button.jsx";

const TONES = ["Professional", "Friendly", "Formal", "Casual"];
const LENGTHS = ["Short", "Medium", "Detailed"];

export function InputPanel({
  recipient,
  setRecipient,
  purpose,
  setPurpose,
  tone,
  setTone,
  length,
  setLength,
  onGenerate,
  loading,
  error,
  onClear,
}) {
  return (
    <div className="panel">
      <div className="panel-heading">
        <div>
          <span className="small-label">STEP 01</span>
          <h2>Tell us what you need</h2>
        </div>
        <div className="panel-number">01</div>
      </div>

      <Input
        label="Who are you writing to?"
        value={recipient}
        onChange={(e) => setRecipient(e.target.value)}
        placeholder="Professor, HR Manager, Client"
      />

      <Textarea
        label="What do you want to say?"
        value={purpose}
        onChange={(e) => setPurpose(e.target.value)}
        maxLength={500}
        placeholder="Example: Ask my professor for a two-day extension on my assignment."
      />

      <div className="options">
        <Select
          label="Tone"
          value={tone}
          onChange={(e) => setTone(e.target.value)}
          options={TONES}
        />
        <Select
          label="Length"
          value={length}
          onChange={(e) => setLength(e.target.value)}
          options={LENGTHS}
        />
      </div>

      {error && <div className="error-message">{error}</div>}

      <Button
        className="generate-button"
        onClick={onGenerate}
        loading={loading}
      >
        ✦ Generate Email <span>→</span>
      </Button>

      <p className="secure-note">🔒 Protected by JWT authentication</p>

      <Button className="clear-button" onClick={onClear}>
        Clear
      </Button>
    </div>
  );
}