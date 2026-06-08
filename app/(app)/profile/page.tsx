import { UserRound } from "lucide-react";

import { ProfileForm } from "@/components/profile-form";
import { db } from "@/lib/db";
import { commaSeparated, readConstraints } from "@/lib/profile";

export default async function ProfilePage() {
  const profile = await db.founderProfile.findFirst();

  if (!profile) {
    return (
      <div className="empty-state large-empty">
        <UserRound size={28} />
        <p>Founder profile not found.</p>
        <span>Run `pnpm db:seed` to create the initial V1 profile.</span>
      </div>
    );
  }

  const constraints = readConstraints(profile.constraints);

  return (
    <div className="content-stack narrow-content">
      <section className="page-intro">
        <div>
          <p className="section-eyebrow">Personal scoring context</p>
          <h2>Define what a strong founder fit looks like.</h2>
          <p>
            FounderFit uses this profile to judge whether an idea matches your
            skills, audience access, budget, and ability to ship quickly.
          </p>
        </div>
      </section>

      <section className="surface-panel form-panel">
        <ProfileForm
          initialValue={{
            displayName: profile.displayName,
            role: profile.role,
            skills: commaSeparated(profile.skills),
            strongSkills: commaSeparated(profile.strongSkills),
            preferredAudiences: commaSeparated(profile.preferredAudiences),
            preferredBusinessModels: commaSeparated(
              profile.preferredBusinessModels,
            ),
            ...constraints,
          }}
        />
      </section>
    </div>
  );
}
