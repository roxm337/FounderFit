import {
  ArrowUpRight,
  Check,
  CircleDashed,
  type LucideIcon,
} from "lucide-react";

type SectionPlaceholderProps = {
  eyebrow: string;
  title: string;
  description: string;
  icon: LucideIcon;
  nextMilestone: string;
  capabilities: string[];
};

export function SectionPlaceholder({
  eyebrow,
  title,
  description,
  icon: Icon,
  nextMilestone,
  capabilities,
}: SectionPlaceholderProps) {
  return (
    <section className="placeholder-grid">
      <div className="placeholder-hero">
        <div className="hero-grid" aria-hidden="true" />
        <div className="section-icon">
          <Icon size={24} strokeWidth={1.6} />
        </div>
        <p className="section-eyebrow">{eyebrow}</p>
        <h2>{title}</h2>
        <p className="section-description">{description}</p>
        <div className="milestone-chip">
          <CircleDashed size={14} />
          <span>{nextMilestone}</span>
        </div>
      </div>

      <aside className="capability-panel">
        <div className="panel-heading">
          <div>
            <p className="section-eyebrow">Planned surface</p>
            <h3>What lands here</h3>
          </div>
          <ArrowUpRight aria-hidden="true" size={19} />
        </div>
        <ul>
          {capabilities.map((capability) => (
            <li key={capability}>
              <span className="check-box">
                <Check aria-hidden="true" size={12} />
              </span>
              {capability}
            </li>
          ))}
        </ul>
      </aside>
    </section>
  );
}
