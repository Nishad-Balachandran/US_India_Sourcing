import { InfoPage } from "../../components/InfoPage";

export default function CategoriesPage() {
  return (
    <InfoPage
      kicker="Categories"
      title="High-Demand B2B Sourcing Categories"
      subtitle="Curated lanes for US buyers sourcing from India with category-tuned qualification and quote templates."
      sections={[
        {
          title: "Softlines and Packaging",
          description: "Textiles, apparel accessories, reusable bags, and private-label packaging materials.",
          bullets: ["Cotton tote bags", "Eco packaging", "Uniform textiles"],
        },
        {
          title: "Industrial and Components",
          description: "Engineering components, fabricated metal, and custom manufacturing programs.",
          bullets: ["Machined parts", "Castings", "Assemblies"],
        },
        {
          title: "Home and Consumer Goods",
          description: "Household products and decor with quality and compliance controls built into sourcing workflows.",
          bullets: ["Kitchenware", "Home decor", "Storage solutions"],
        },
        {
          title: "Specialty Sourcing",
          description: "Custom runs for niche categories with guided RFQ and verification.",
          bullets: ["Low-MOQ pilots", "Seasonal products", "Co-development"],
        },
      ]}
    />
  );
}
