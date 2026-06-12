"use client";

import { Plus, RefreshCw, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

export function SyncHackerNewsButton() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");

  async function sync() {
    setPending(true);
    setMessage("");
    const response = await fetch("/api/sources/hn_algolia/sync", {
      method: "POST",
    });
    const payload = (await response.json()) as {
      fetchedCount?: number;
      newCount?: number;
      duplicateCount?: number;
      error?: { message?: string };
    };
    setPending(false);

    if (!response.ok) {
      setMessage(payload.error?.message ?? "Sync failed.");
      router.refresh();
      return;
    }

    setMessage(
      `Imported ${payload.newCount ?? 0} new candidates; ${payload.duplicateCount ?? 0} duplicates skipped.`,
    );
    router.refresh();
  }

  return (
    <div className="action-stack">
      <button
        className="primary-button"
        disabled={pending}
        onClick={sync}
        type="button"
      >
        <RefreshCw className={pending ? "spin" : ""} size={15} />
        {pending ? "Syncing..." : "Sync Hacker News"}
      </button>
      <p aria-live="polite" className="form-message">
        {message}
      </p>
    </div>
  );
}

export function AnalyzeCandidatesButton({
  candidateCount,
}: {
  candidateCount: number;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");

  async function analyze() {
    setPending(true);
    setMessage("");
    const response = await fetch("/api/candidates/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ limit: Math.min(5, candidateCount) }),
    });
    const payload = (await response.json()) as {
      analyzedCount?: number;
      skippedCount?: number;
      error?: { message?: string };
    };
    setPending(false);

    if (!response.ok) {
      setMessage(payload.error?.message ?? "Candidate analysis failed.");
      return;
    }

    setMessage(
      `Promoted ${payload.analyzedCount ?? 0} ideas. Low-signal candidates stayed in the inbox.`,
    );
    router.refresh();
  }

  return (
    <div className="action-stack">
      <button
        className="primary-button"
        disabled={pending || candidateCount === 0}
        onClick={analyze}
        type="button"
      >
        <Sparkles className={pending ? "spin" : ""} size={15} />
        {pending ? "Analyzing..." : "Analyze best candidates"}
      </button>
      <p aria-live="polite" className="form-message">
        {message}
      </p>
    </div>
  );
}

export function ManualCandidateForm() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage("");

    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const response = await fetch("/api/candidates/manual", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: form.get("title"),
        description: form.get("description"),
        sourceUrl: form.get("sourceUrl"),
      }),
    });
    const payload = (await response.json()) as {
      error?: { message?: string };
    };
    setPending(false);

    if (!response.ok) {
      setMessage(payload.error?.message ?? "Could not save the candidate.");
      return;
    }

    formElement.reset();
    setMessage("Candidate added to the inbox.");
    router.refresh();
  }

  return (
    <form className="product-form compact-form" onSubmit={onSubmit}>
      <label className="field">
        <span>Candidate title</span>
        <input
          name="title"
          placeholder="A focused product opportunity"
          required
        />
      </label>
      <label className="field">
        <span>Problem or opportunity</span>
        <textarea
          name="description"
          placeholder="Describe the customer, pain point, and why the idea matters."
          required
          rows={5}
        />
      </label>
      <label className="field">
        <span>
          Source URL <em>optional</em>
        </span>
        <input name="sourceUrl" placeholder="https://..." type="url" />
      </label>
      <div className="form-actions">
        <p aria-live="polite" className="form-message">
          {message}
        </p>
        <button className="secondary-button" disabled={pending} type="submit">
          <Plus size={15} />
          {pending ? "Adding..." : "Add candidate"}
        </button>
      </div>
    </form>
  );
}
