export type SupplierRecord = {
  supplierId: string;
  name: string;
  city: string;
  categories: string[];
  certifications: string[];
  minOrderQty: number;
  monthlyCapacity: number;
  leadTimeDays: number;
  avgUnitPriceUsd: number;
  onTimeDeliveryRate: number;
  qualityComplaintRate: number;
  responseTimeHours: number;
  paymentDisputesLast12m: number;
  pastUsShipments: number;
};

export const SUPPLIERS: SupplierRecord[] = [
  {
    supplierId: "SUP-IND-001",
    name: "Surat Eco Textiles",
    city: "Surat",
    categories: ["organic cotton tote bags", "textile bags"],
    certifications: ["GOTS", "OEKO-TEX", "ISO 9001"],
    minOrderQty: 3000,
    monthlyCapacity: 120000,
    leadTimeDays: 28,
    avgUnitPriceUsd: 2.05,
    onTimeDeliveryRate: 0.94,
    qualityComplaintRate: 0.03,
    responseTimeHours: 4,
    paymentDisputesLast12m: 0,
    pastUsShipments: 95,
  },
  {
    supplierId: "SUP-IND-002",
    name: "Coimbatore Carry Solutions",
    city: "Coimbatore",
    categories: ["organic cotton tote bags", "promotional bags"],
    certifications: ["ISO 9001", "SEDEX"],
    minOrderQty: 1500,
    monthlyCapacity: 80000,
    leadTimeDays: 21,
    avgUnitPriceUsd: 2.22,
    onTimeDeliveryRate: 0.97,
    qualityComplaintRate: 0.02,
    responseTimeHours: 3,
    paymentDisputesLast12m: 1,
    pastUsShipments: 76,
  },
  {
    supplierId: "SUP-IND-003",
    name: "Jaipur Threads Export House",
    city: "Jaipur",
    categories: ["textile bags", "jute bags"],
    certifications: ["GOTS", "BSCI"],
    minOrderQty: 5000,
    monthlyCapacity: 100000,
    leadTimeDays: 32,
    avgUnitPriceUsd: 1.98,
    onTimeDeliveryRate: 0.9,
    qualityComplaintRate: 0.04,
    responseTimeHours: 8,
    paymentDisputesLast12m: 1,
    pastUsShipments: 44,
  },
  {
    supplierId: "SUP-IND-004",
    name: "Ahmedabad Premium Pack",
    city: "Ahmedabad",
    categories: ["organic cotton tote bags", "canvas bags"],
    certifications: ["GOTS", "ISO 14001", "WRAP"],
    minOrderQty: 4000,
    monthlyCapacity: 140000,
    leadTimeDays: 25,
    avgUnitPriceUsd: 2.1,
    onTimeDeliveryRate: 0.96,
    qualityComplaintRate: 0.015,
    responseTimeHours: 5,
    paymentDisputesLast12m: 0,
    pastUsShipments: 122,
  },
  {
    supplierId: "SUP-IND-005",
    name: "Tiruppur Green Fabrics",
    city: "Tiruppur",
    categories: ["organic cotton tote bags", "apparel"],
    certifications: ["GOTS", "USDA Organic", "ISO 9001"],
    minOrderQty: 2000,
    monthlyCapacity: 90000,
    leadTimeDays: 24,
    avgUnitPriceUsd: 2.18,
    onTimeDeliveryRate: 0.95,
    qualityComplaintRate: 0.022,
    responseTimeHours: 4,
    paymentDisputesLast12m: 0,
    pastUsShipments: 88,
  },
];
