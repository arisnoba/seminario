"use client";

import { useRef, useState } from "react";

export function CopyEmail({ email, buttonClass, statusClass }: { email: string; buttonClass: string; statusClass: string }) {
  const emailField = useRef<HTMLInputElement>(null);
  const copyButton = useRef<HTMLButtonElement>(null);
  const [status, setStatus] = useState<"idle" | "copied" | "manual">("idle");

  async function copy() {
    if (navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(email);
        setStatus("copied");
        return;
      } catch {
        // An embedded browser may block the Clipboard API.
      }
    }

    const input = emailField.current;
    if (!input) return;
    input.hidden = false;
    input.focus();
    input.select();
    input.setSelectionRange(0, email.length);
    if (document.execCommand("copy")) {
      input.hidden = true;
      copyButton.current?.focus();
      setStatus("copied");
      return;
    }
    setStatus("manual");
  }

  return (
    <>
      <button ref={copyButton} type="button" className={buttonClass} onClick={copy}>Copy email</button>
      <p className={statusClass} role="status">
        {status === "copied" && "Email copied."}
        {status === "manual" && "Select and copy the email address."}
      </p>
      <input ref={emailField} hidden={status !== "manual"} readOnly value={email} type="text" aria-label="Email address to copy" />
    </>
  );
}
