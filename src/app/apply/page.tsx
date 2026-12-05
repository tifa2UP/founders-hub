import ApplyForm from "@/components/site/ApplyForm";
import ApplySun from "@/components/site/ApplySun";
import SitePage from "@/components/site/SitePage";

export default function ApplyPage() {
  return (
    <SitePage label="Apply" title="Join Founders Hub" variant="apply">
      <ApplySun />
      <p className="apply-lead">Two ways in. Tell us what you are building. We read every application.</p>
      <ApplyForm />
    </SitePage>
  );
}
