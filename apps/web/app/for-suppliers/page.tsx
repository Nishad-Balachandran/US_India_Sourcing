import { InfoPage } from "../../components/InfoPage";

export default function ForSuppliersPage() {
  return (
    <InfoPage
      kicker="For Suppliers"
      title="Win More Orders with Better Response Quality"
      subtitle="Supplier teams can publish trust signals, respond to RFQs with AI help, and improve conversion through performance analytics."
      ctas={[
        { href: "/supplier-workflow", label: "View Supplier Workflow" },
        { href: "/supplier-signup", label: "Supplier Signup" },
        { href: "/supplier-dashboard", label: "Open Supplier Dashboard" },
      ]}
      sections={[
        {
          title: "Faster Quote Turnaround",
          description: "Capture buyer intent and submit complete quotes with commercial and logistics details quickly.",
          bullets: ["Quote submission", "Buyer-supplier chat", "Product catalog"],
        },
        {
          title: "Trust and Verification",
          description: "Show verification status, quality controls, and compliance readiness to reduce buyer risk perception.",
          bullets: ["Supplier profile", "Supplier verification", "Basic compliance checklist"],
        },
      ]}
    />
  );
}
