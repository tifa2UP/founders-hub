import ApplyForm from "@/components/site/ApplyForm";
import ApplySun from "@/components/site/ApplySun";
import SitePage from "@/components/site/SitePage";

export default function ApplyPage() {
  return (
    <SitePage label="Apply" title="Join Founders Hub" variant="apply">
      <ApplySun />
      <p className="apply-lead">For the wildly ambitious. If you are building something that redefines an industry, tell us about it. We read every application.</p>
      <ApplyForm />
    </SitePage>
  );
}
