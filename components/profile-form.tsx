"use client";

import { Save } from "lucide-react";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

import { parseCommaSeparated } from "@/lib/profile";

type ProfileFormProps = {
  initialValue: {
    displayName: string;
    role: string;
    skills: string;
    strongSkills: string;
    preferredAudiences: string;
    preferredBusinessModels: string;
    maxMvpWeeks: number;
    maxMonthlyBudgetUsd: number;
  };
};

export function ProfileForm({ initialValue }: ProfileFormProps) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage("");

    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        displayName: form.get("displayName"),
        role: form.get("role"),
        skills: parseCommaSeparated(String(form.get("skills") ?? "")),
        strongSkills: parseCommaSeparated(
          String(form.get("strongSkills") ?? ""),
        ),
        preferredAudiences: parseCommaSeparated(
          String(form.get("preferredAudiences") ?? ""),
        ),
        preferredBusinessModels: parseCommaSeparated(
          String(form.get("preferredBusinessModels") ?? ""),
        ),
        maxMvpWeeks: Number(form.get("maxMvpWeeks")),
        maxMonthlyBudgetUsd: Number(form.get("maxMonthlyBudgetUsd")),
      }),
    });
    const payload = (await response.json()) as {
      error?: { message?: string };
    };

    setPending(false);
    if (!response.ok) {
      setMessage(payload.error?.message ?? "Could not update the profile.");
      return;
    }

    setMessage("Founder profile saved.");
    router.refresh();
  }

  return (
    <form className="product-form" onSubmit={onSubmit}>
      <div className="form-grid two-columns">
        <label className="field">
          <span>Name</span>
          <input
            defaultValue={initialValue.displayName}
            name="displayName"
            required
          />
        </label>
        <label className="field">
          <span>Role</span>
          <input defaultValue={initialValue.role} name="role" required />
        </label>
      </div>

      <label className="field">
        <span>Skills</span>
        <textarea defaultValue={initialValue.skills} name="skills" rows={3} />
        <small>Comma-separated technologies and capabilities.</small>
      </label>
      <label className="field">
        <span>Strong skills</span>
        <textarea
          defaultValue={initialValue.strongSkills}
          name="strongSkills"
          rows={3}
        />
      </label>
      <div className="form-grid two-columns">
        <label className="field">
          <span>Preferred audiences</span>
          <textarea
            defaultValue={initialValue.preferredAudiences}
            name="preferredAudiences"
            rows={3}
          />
        </label>
        <label className="field">
          <span>Preferred business models</span>
          <textarea
            defaultValue={initialValue.preferredBusinessModels}
            name="preferredBusinessModels"
            rows={3}
          />
        </label>
      </div>
      <div className="form-grid two-columns">
        <label className="field">
          <span>Maximum MVP time</span>
          <div className="input-suffix">
            <input
              defaultValue={initialValue.maxMvpWeeks}
              max={52}
              min={1}
              name="maxMvpWeeks"
              type="number"
            />
            <span>weeks</span>
          </div>
        </label>
        <label className="field">
          <span>Monthly build budget</span>
          <div className="input-suffix">
            <span>$</span>
            <input
              defaultValue={initialValue.maxMonthlyBudgetUsd}
              min={0}
              name="maxMonthlyBudgetUsd"
              type="number"
            />
          </div>
        </label>
      </div>

      <div className="form-actions">
        <p aria-live="polite" className="form-message">
          {message}
        </p>
        <button className="primary-button" disabled={pending} type="submit">
          <Save size={15} />
          {pending ? "Saving..." : "Save profile"}
        </button>
      </div>
    </form>
  );
}
