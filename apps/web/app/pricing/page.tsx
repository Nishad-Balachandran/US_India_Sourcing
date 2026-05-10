import { InfoPage } from "../../components/InfoPage";

export default function PricingPage() {
  return (
    <InfoPage
      kicker="Pricing"
      title="Simple Plans for Teams Scaling Trade"
      subtitle="Start with buyer or supplier workflows and upgrade to multi-tenant operations with admin controls."
      sections={[
        {
          title: "Starter",
          description: "For pilot programs and smaller sourcing teams beginning with AI-assisted RFQ and matching.",
          bullets: ["Up to 50 RFQs/month", "Buyer dashboard", "Basic support"],
        },
        {
          title: "Growth",
          description: "For active procurement organizations needing stronger analytics and verification tooling.",
          bullets: ["Unlimited RFQs", "Quote comparison", "Supplier verification workflows"],
        },
        {
          title: "Enterprise",
          description: "For multi-team rollouts with advanced controls, API integrations, and compliance governance.",
          bullets: ["Admin dashboard", "SLA support", "Custom integrations"],
        },
      ]}
      ctas={[
        { href: "/buyer-signup", label: "Start as Buyer" },
        { href: "/supplier-signup", label: "Start as Supplier" },
      ]}
    />
  );
}
