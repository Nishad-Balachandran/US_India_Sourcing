import { InfoPage } from "../../components/InfoPage";

export default function ForBuyersPage() {
  return (
    <InfoPage
      kicker="For Buyers"
      title="Source Faster with Verified Indian Suppliers"
      subtitle="Buyer teams can move from one-line intent to shipment-ready order execution with AI support in every stage."
      ctas={[
        { href: "/buyer-workflow", label: "View Buyer Workflow" },
        { href: "/buyer-signup", label: "Buyer Signup" },
        { href: "/buyer-dashboard", label: "Open Buyer Dashboard" },
      ]}
      sections={[
        {
          title: "Smart RFQ Operations",
          description: "Generate structured RFQs with target quality, logistics windows, and negotiation guardrails.",
          bullets: ["RFQ creation", "AI RFQ assistant", "Supplier matching"],
        },
        {
          title: "Commercial Confidence",
          description: "Compare quote components, landed cost, and compliance checkpoints before award.",
          bullets: ["Quote comparison", "Compliance checklist", "Buyer-supplier chat"],
        },
      ]}
    />
  );
}