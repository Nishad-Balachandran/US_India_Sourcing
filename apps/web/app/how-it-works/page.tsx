import { InfoPage } from "../../components/InfoPage";

export default function HowItWorksPage() {
  return (
    <InfoPage
      kicker="How It Works"
      title="One Workflow from Intent to Reorder"
      subtitle="huhu.com combines AI agents and human control points to simplify cross-border sourcing operations."
      sections={[
        {
          title: "1. Capture Requirement",
          description: "Buyer enters one-line requirement. AI structures RFQ, constraints, and category assumptions.",
        },
        {
          title: "2. Match and Verify",
          description: "System surfaces suitable suppliers and overlays verification and risk context.",
        },
        {
          title: "3. Quote and Compare",
          description: "Suppliers submit quotes; platform normalizes totals and highlights commercial differences.",
        },
        {
          title: "4. Execute and Learn",
          description: "Shipment, compliance, and quality checkpoints are tracked; insights feed reorder recommendations.",
        },
      ]}
    />
  );
}
