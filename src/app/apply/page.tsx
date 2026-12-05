import ApplyForm from "@/components/site/ApplyForm";
import ApplySun from "@/components/site/ApplySun";
import SitePage from "@/components/site/SitePage";

const FACTS = [
  { label: "Seats", value: "25" },
  { label: "Desk", value: "1500 NOK per month" },
  { label: "Equity", value: "None" },
];

export default function ApplyPage() {
  return (
    <SitePage label="Residency" title="Apply for Residency" variant="apply">
      <ApplySun />
      <p className="apply-lead">Tell us what you are building. We answer within a few days.</p>
      <dl className="apply-facts">
        {FACTS.map((f) => (
          <div key={f.label}>
            <dt className="mono">{f.label}</dt>
            <dd>{f.value}</dd>
          </div>
        ))}
      </dl>
      <ApplyForm />
    </SitePage>
  );
}
