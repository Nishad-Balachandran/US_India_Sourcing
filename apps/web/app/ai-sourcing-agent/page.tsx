import { InfoPage } from "../../components/InfoPage";

export default function AiSourcingAgentPage() {
  return (
    <InfoPage
      kicker="AI Sourcing Agent"
      title="Agentic Copilot for US-India Procurement"
      subtitle="Specialized AI agents coordinate discovery, RFQ, quote analysis, and risk checks while teams stay in control."
      ctas={[
        { href: "/rfq-creation", label: "Create RFQ" },
        { href: "/ai-rfq-assistant", label: "Open AI RFQ Assistant" },
      ]}
      sections={[
        {
          title: "Intent Parser",
          description: "Transforms plain-language requests into structured sourcing requirements.",
        },
        {
          title: "Supplier Discovery",
          description: "Matches suppliers based on category, capability, location, and historical trust signals.",
        },
        {
          title: "Quote Intelligence",
          description: "Normalizes quote line items and highlights outliers for rapid decision-making.",
        },
        {
          title: "Execution Watch",
          description: "Tracks compliance, shipment milestones, and potential dispute triggers.",
        },
      ]}
    />
  );
}
