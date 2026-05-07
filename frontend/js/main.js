const API_BASE = 'http://127.0.0.1:8000/api';

const fallbackSuppliers = [
  {
    id: 1,
    name: 'Surat Textile Collective',
    industry: 'Textiles & Apparel',
    city: 'Surat, Gujarat',
    country: 'India',
    rating: 4.9,
    verified: true,
    moq: '500 pcs',
    leadTime: '18 days',
    priceRange: '$6.20 - $12.80',
    image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=80',
    certifications: ['ISO 9001', 'OEKO-TEX', 'GOTS'],
    specialties: ['Private label apparel', 'Organic cotton', 'Walmart compliance'],
    summary: 'High-volume garment exporter focused on US retail and DTC apparel programs.'
  },
  {
    id: 2,
    name: 'Hyderabad Nutra Labs',
    industry: 'Pharmaceuticals',
    city: 'Hyderabad, Telangana',
    country: 'India',
    rating: 4.8,
    verified: true,
    moq: '10,000 units',
    leadTime: '24 days',
    priceRange: '$0.42 - $2.15',
    image: 'https://images.unsplash.com/photo-1584362917165-526a968579e8?auto=format&fit=crop&w=900&q=80',
    certifications: ['FDA', 'WHO-GMP', 'ISO 22000'],
    specialties: ['Nutraceuticals', 'Private label supplements', 'US documentation'],
    summary: 'Specialized in FDA-aligned nutraceutical manufacturing with batch traceability.'
  },
  {
    id: 3,
    name: 'Moradabad Artisan House',
    industry: 'Handicrafts & Decor',
    city: 'Moradabad, Uttar Pradesh',
    country: 'India',
    rating: 4.7,
    verified: true,
    moq: '300 pcs',
    leadTime: '21 days',
    priceRange: '$8.00 - $38.00',
    image: 'https://images.unsplash.com/photo-1517705008128-361805f42e86?auto=format&fit=crop&w=900&q=80',
    certifications: ['SEDEX', 'Fair Trade'],
    specialties: ['Metal decor', 'Holiday collections', 'Custom packaging'],
    summary: 'A curated network of artisan manufacturers for premium home decor collections.'
  },
  {
    id: 4,
    name: 'Pune Precision Forge',
    industry: 'Auto Components',
    city: 'Pune, Maharashtra',
    country: 'India',
    rating: 4.8,
    verified: true,
    moq: '1,000 units',
    leadTime: '30 days',
    priceRange: '$4.40 - $27.00',
    image: 'https://images.unsplash.com/photo-1487754180451-c456f719a1fc?auto=format&fit=crop&w=900&q=80',
    certifications: ['IATF 16949', 'ISO 14001'],
    specialties: ['Forged components', 'CNC machining', 'PPAP support'],
    summary: 'Automotive supplier with engineering and QA workflows built for US component buyers.'
  },
  {
    id: 5,
    name: 'Jaipur Gemcraft Studio',
    industry: 'Jewellery & Gems',
    city: 'Jaipur, Rajasthan',
    country: 'India',
    rating: 4.6,
    verified: true,
    moq: '150 pcs',
    leadTime: '16 days',
    priceRange: '$18.00 - $120.00',
    image: 'https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=900&q=80',
    certifications: ['BIS Hallmark', 'RJC'],
    specialties: ['Sterling silver', 'Semi-precious stones', 'Boutique batches'],
    summary: 'Design-forward jewelry supplier for boutique brands and curated retail drops.'
  },
  {
    id: 6,
    name: 'Kochi Spice Exports',
    industry: 'Agriculture & Food',
    city: 'Kochi, Kerala',
    country: 'India',
    rating: 4.9,
    verified: true,
    moq: '2 MT',
    leadTime: '12 days',
    priceRange: '$1,200 - $4,900 / ton',
    image: 'https://images.unsplash.com/photo-1501004318641-b39e6451bec6?auto=format&fit=crop&w=900&q=80',
    certifications: ['USDA Organic', 'FSSAI', 'HACCP'],
    specialties: ['Spices', 'Organic sourcing', 'Private blend support'],
    summary: 'Bulk spice and food ingredient exporter with strong documentation for US imports.'
  },
  {
    id: 7,
    name: 'Carolina Textile Works',
    industry: 'Textiles & Apparel',
    city: 'Charlotte, North Carolina',
    country: 'United States',
    rating: 4.7,
    verified: true,
    moq: '400 pcs',
    leadTime: '12 days',
    priceRange: '$4.80 - $14.50',
    image: 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=900&q=80',
    certifications: ['WRAP', 'ISO 9001'],
    specialties: ['Small batch apparel', 'Fast replenishment', 'Domestic fulfillment'],
    summary: 'US-based contract apparel partner focused on short lead-time production and replenishment.'
  },
  {
    id: 8,
    name: 'Midwest Precision Components',
    industry: 'Auto Components',
    city: 'Cleveland, Ohio',
    country: 'United States',
    rating: 4.8,
    verified: true,
    moq: '800 units',
    leadTime: '15 days',
    priceRange: '$6.40 - $32.00',
    image: 'https://images.unsplash.com/photo-1581093458791-9f3c3900df4b?auto=format&fit=crop&w=900&q=80',
    certifications: ['IATF 16949', 'ISO 14001'],
    specialties: ['CNC precision parts', 'Automotive assemblies', 'Engineering support'],
    summary: 'Domestic US supplier for precision auto and industrial components with engineering collaboration.'
  },
  {
    id: 9,
    name: 'Pacific Wellness Labs',
    industry: 'Pharmaceuticals',
    city: 'San Diego, California',
    country: 'United States',
    rating: 4.8,
    verified: true,
    moq: '8,000 units',
    leadTime: '14 days',
    priceRange: '$0.65 - $2.45',
    image: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=900&q=80',
    certifications: ['FDA Registered', 'cGMP', 'NSF'],
    specialties: ['Supplements', 'Capsules and gummies', 'Private label'],
    summary: 'US nutraceutical manufacturer with FDA registration and scalable private-label programs.'
  }
];

const fallbackProducts = [
  {
    id: 1001,
    supplierId: 1,
    supplier: 'Surat Textile Collective',
    name: 'Organic Cotton Crew T-Shirt',
    category: 'Textiles & Apparel',
    price: '$6.80/unit',
    moq: '5,000 units',
    leadTime: '18 days',
    origin: 'India',
    rating: 4.9,
    orders: 312,
    image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=80',
    description: 'Combed organic cotton with private-label packaging support for US retail programs.'
  },
  {
    id: 1002,
    supplierId: 2,
    supplier: 'Hyderabad Nutra Labs',
    name: 'Vitamin C Gummies 500mg',
    category: 'Pharmaceuticals',
    price: '$0.22/unit',
    moq: '25,000 units',
    leadTime: '22 days',
    origin: 'India',
    rating: 4.8,
    orders: 284,
    image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=900&q=80',
    description: 'cGMP private-label nutraceutical gummy with COA and stability documentation.'
  },
  {
    id: 1003,
    supplierId: 4,
    supplier: 'Pune Precision Forge',
    name: 'Forged Axle Bracket',
    category: 'Auto Components',
    price: '$5.90/unit',
    moq: '1,200 units',
    leadTime: '16 days',
    origin: 'India',
    rating: 4.8,
    orders: 241,
    image: 'https://images.unsplash.com/photo-1487754180451-c456f719a1fc?auto=format&fit=crop&w=900&q=80',
    description: 'PPAP-ready forged bracket with CNC finishing and traceability docs.'
  },
  {
    id: 1004,
    supplierId: 6,
    supplier: 'Kochi Spice Exports',
    name: 'Organic Turmeric Powder',
    category: 'Agriculture & Food',
    price: '$2,050/ton',
    moq: '2 tons',
    leadTime: '12 days',
    origin: 'India',
    rating: 4.9,
    orders: 338,
    image: 'https://images.unsplash.com/photo-1501004318641-b39e6451bec6?auto=format&fit=crop&w=900&q=80',
    description: 'USDA Organic turmeric with private blend and pouching options.'
  },
  {
    id: 1005,
    supplierId: 8,
    supplier: 'Midwest Precision Components',
    name: 'CNC Aluminum Housing',
    category: 'Auto Components',
    price: '$14.20/unit',
    moq: '900 units',
    leadTime: '15 days',
    origin: 'United States',
    rating: 4.8,
    orders: 204,
    image: 'https://images.unsplash.com/photo-1581093458791-9f3c3900df4b?auto=format&fit=crop&w=900&q=80',
    description: 'Precision-machined aluminum housing for automotive and industrial assemblies.'
  },
  {
    id: 1006,
    supplierId: 9,
    supplier: 'Pacific Wellness Labs',
    name: 'Ashwagandha Capsules 600mg',
    category: 'Pharmaceuticals',
    price: '$0.74/unit',
    moq: '20,000 units',
    leadTime: '14 days',
    origin: 'United States',
    rating: 4.8,
    orders: 223,
    image: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=900&q=80',
    description: 'cGMP capsule production with bottling, label, and fulfillment prep.'
  }
];

const fallbackClientDashboard = {
  kpis: [
    { label: 'AI Shortlists', value: '6', delta: 'Buyer briefs converted to sourcing lanes' },
    { label: 'Active RFQs', value: '2', delta: 'Commercial requests in flight' },
    { label: 'Orders In Fulfillment', value: '1', delta: 'Tracked through milestone control tower' },
    { label: 'Projected Savings', value: '$184K', delta: 'Compared with prior sourcing cycle' }
  ],
  workflow: [
    { title: '1. HUHU AI', count: 6, detail: 'Discovery briefs translated into shortlist logic' },
    { title: '2. RFQ Issued', count: 2, detail: 'Structured requests sent to suppliers' },
    { title: '3. Negotiation', count: 1, detail: 'Price, lead time, and terms under review' },
    { title: '4. Order Placement', count: 1, detail: 'Accepted quotes converted to orders' },
    { title: '5. Fulfillment', count: 1, detail: 'Production, transit, and delivery milestones' },
    { title: '6. Reporting', count: 4, detail: 'Cycle time, savings, risk, and supplier mix' }
  ],
  funnel: [
    { stage: 'HUHU AI recommendations', volume: 6, conversion: '100%', notes: 'Cross-market shortlist spanning US and India suppliers' },
    { stage: 'RFQs launched', volume: 2, conversion: '67%', notes: 'Commercially qualified requests with quantity and target price' },
    { stage: 'Negotiations live', volume: 1, conversion: '50%', notes: 'Counter-offers underway on price and lead time' },
    { stage: 'Orders confirmed', volume: 1, conversion: '33%', notes: 'Accepted negotiation converted to operational order' }
  ],
  analytics: [
    { label: 'Average RFQ cycle', value: '4.6 days', detail: 'From AI brief to first compliant quote' },
    { label: 'On-time milestone rate', value: '96%', detail: 'Across booked, transit, and delivery events' },
    { label: 'US vs India mix', value: '3:6', detail: 'Supplier base currently available by market' },
    { label: 'Risk watchlist', value: '2 lanes', detail: 'One QA review and one customs-sensitive lane' }
  ],
  chartSeries: {
    funnel: [
      { label: 'HUHU AI', value: 6 },
      { label: 'RFQ', value: 2 },
      { label: 'Negotiate', value: 1 },
      { label: 'Order', value: 1 }
    ],
    marketMix: [
      { label: 'US', value: 3 },
      { label: 'India', value: 6 }
    ]
  },
  shipments: [
    {
      orderId: 101,
      supplier: 'Surat Textile Collective',
      product: 'Organic Cotton Tees',
      status: 'In Transit',
      eta: '2026-05-18',
      route: 'Mumbai Port -> Savannah DC',
      paymentStatus: 'Deposit Paid'
    }
  ],
  orders: [
    {
      id: 101,
      supplier: 'Surat Textile Collective',
      product: 'Organic Cotton Tees',
      value: '$42,000',
      status: 'In Transit',
      eta: '2026-05-18',
      paymentStatus: 'Deposit Paid',
      route: 'Mumbai Port -> Savannah DC'
    }
  ]
};

const fallbackSupplierDashboard = {
  kpis: [
    { label: 'Buyer Leads', value: '28', delta: '+6 this month' },
    { label: 'Quote Requests', value: '14', delta: '5 need response today' },
    { label: 'Win Rate', value: '38%', delta: '+4.2% QoQ' },
    { label: 'Compliance Score', value: '96%', delta: 'All docs up to date' }
  ],
  inquiries: [
    { buyer: 'NutraLife USA', requirement: 'Private label gummies', value: '$120,000', status: 'Pending' },
    { buyer: 'RetailMax Inc.', requirement: 'Holiday decor assortment', value: '$68,000', status: 'Open' },
    { buyer: 'Precision Parts Co.', requirement: 'Steel castings', value: '$210,000', status: 'Closed' }
  ],
  orders: [
    {
      id: 101,
      supplier: 'Surat Textile Collective',
      buyer: 'RetailMax Inc.',
      product: 'Organic Cotton Tees',
      value: '$42,000',
      status: 'In Transit',
      stage: 'In Transit',
      paymentStatus: 'Deposit Paid',
      eta: '2026-05-18',
      route: 'Mumbai Port -> Savannah DC',
      incoterm: 'FOB Mumbai',
      lastUpdate: 'Container departed transshipment hub.',
      milestones: buildOrderMilestones('In Transit')
    }
  ],
  analytics: [
    { label: 'Quote turnaround', value: '18 hrs', detail: 'Median time to first supplier response' },
    { label: 'Order ack rate', value: '1/1', detail: 'Orders advanced by supplier execution team' },
    { label: 'On-time bookings', value: '92%', detail: 'Shipments booked within agreed export window' },
    { label: 'Compliance readiness', value: '96%', detail: 'Required docs and milestone evidence on file' }
  ],
  chartSeries: {
    quoteStages: [
      { label: 'RFQ', value: 2 },
      { label: 'Negotiating', value: 1 },
      { label: 'Accepted', value: 1 }
    ],
    executionStages: [
      { label: 'Open', value: 1 },
      { label: 'Acknowledged', value: 1 },
      { label: 'Delivered', value: 0 }
    ]
  }
};

const fallbackNegotiations = {
  negotiations: [
    {
      id: 1,
      supplierId: 2,
      supplier: 'Hyderabad Nutra Labs',
      buyer: 'NutraLife USA',
      product: 'Private Label Gummies',
      quantity: '25,000 units',
      targetPrice: '$0.18/unit',
      status: 'Negotiating',
      currentOffer: '$0.22/unit',
      leadTime: '22 days',
      messages: [
        { sender: 'Buyer', message: 'Need cGMP gummy manufacturing for 25k units. Can you meet $0.18?', time: '2026-05-02 10:20' },
        { sender: 'Supplier', message: 'We can offer $0.22 with full testing docs and 22-day lead time.', time: '2026-05-02 14:05' }
      ]
    }
  ]
};

const fallbackOrders = {
  orders: [
    {
      id: 101,
      negotiationId: 3,
      supplier: 'Surat Textile Collective',
      buyer: 'RetailMax Inc.',
      product: 'Organic Cotton Tees',
      value: '$42,000',
      status: 'In Transit',
      stage: 'In Transit',
      supplierCountry: 'India',
      buyerCountry: 'United States',
      incoterm: 'FOB Mumbai',
      paymentStatus: 'Deposit Paid',
      eta: '2026-05-18',
      route: 'Mumbai Port -> Savannah DC',
      lastUpdate: 'Container departed transshipment hub.',
      milestones: buildOrderMilestones('In Transit')
    }
  ]
};

function $(selector, parent = document) {
  return parent.querySelector(selector);
}

function $all(selector, parent = document) {
  return [...parent.querySelectorAll(selector)];
}

function safeJSONParse(value, fallback) {
  try {
    return JSON.parse(value) ?? fallback;
  } catch {
    return fallback;
  }
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function initNavbar() {
  const navbar = $('#navbar');
  const hamburger = $('#hamburger');
  const navLinks = $('#navLinks');

  if (navbar) {
    const handleScroll = () => {
      navbar.classList.toggle('scrolled', window.scrollY > 10);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll);

    // Show signed-in user info if logged in
    const currentUser = safeJSONParse(localStorage.getItem('currentUser'), null);
    const navActions = navbar.querySelector('.nav-actions');
    if (currentUser && navActions) {
      const roleLabel = currentUser.role === 'supplier' ? 'Supplier' : 'Buyer';
      const roleClass = currentUser.role === 'supplier' ? 'nav-role-supplier' : 'nav-role-buyer';
      const countryShort = currentUser.country === 'India' ? '🇮🇳 India' : '🇺🇸 US';
      navActions.innerHTML = `
        <div class="nav-user-chip">
          <span class="nav-user-avatar">${(currentUser.name || 'U')[0].toUpperCase()}</span>
          <div class="nav-user-info">
            <span class="nav-user-name">${escapeHtml(currentUser.name || currentUser.email)}</span>
            <span class="nav-user-role ${roleClass}">${countryShort} ${roleLabel}</span>
          </div>
        </div>
        <a href="#" class="btn btn-outline" id="navSignOut">Sign Out</a>
      `;
      $('#navSignOut', navbar).addEventListener('click', (e) => {
        e.preventDefault();
        localStorage.removeItem('currentUser');
        const isRoot = window.location.pathname.endsWith('index.html') || window.location.pathname.endsWith('/');
        window.location.href = isRoot ? 'pages/login.html' : 'login.html';
      });
    }
  }

  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      navLinks.classList.toggle('mobile-open');
    });
  }
}

async function fetchJSON(path, fallback) {
  try {
    const response = await fetch(`${API_BASE}${path}`);
    if (!response.ok) throw new Error('Request failed');
    return await response.json();
  } catch {
    return fallback;
  }
}

async function postJSON(path, payload, fallback) {
  try {
    const response = await fetch(`${API_BASE}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!response.ok) throw new Error('Request failed');
    return await response.json();
  } catch {
    return fallback;
  }
}

async function putJSON(path, payload, fallback) {
  try {
    const response = await fetch(`${API_BASE}${path}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!response.ok) throw new Error('Request failed');
    return await response.json();
  } catch {
    return fallback;
  }
}

async function deleteJSON(path, fallback) {
  try {
    const response = await fetch(`${API_BASE}${path}`, {
      method: 'DELETE'
    });
    if (!response.ok) throw new Error('Request failed');
    return await response.json();
  } catch {
    return fallback;
  }
}

function statusClass(value) {
  return String(value || '').toLowerCase().replace(/[^a-z0-9]+/g, '');
}

function normalizeOrderStage(stage = 'Sample') {
  const mapping = {
    'Order Placed': 'PO',
    'Deposit Paid': 'Escrow Payment',
    'Quality Review': 'Inspection',
    'Booked': 'Shipping',
    'In Transit': 'Shipping',
    'Customs Clearance': 'Customs',
    'Delivered': 'Delivery'
  };
  return mapping[stage] || stage;
}

function buildOrderMilestones(stage = 'Sample') {
  const canonical = [
    'Sample',
    'PO',
    'Escrow Payment',
    'Production',
    'Inspection',
    'Shipping',
    'Customs',
    'Delivery',
    'Completion',
    'Reorder'
  ];
  const normalizedStage = normalizeOrderStage(stage);
  const stageIndex = Math.max(canonical.indexOf(normalizedStage), 0);
  return canonical.map((label, index) => ({
    label,
    status: index < stageIndex ? 'complete' : (index === stageIndex ? 'current' : 'upcoming')
  }));
}

function normalizeOrder(order) {
  const normalizedStage = normalizeOrderStage(order.stage || order.status || 'Sample');
  return {
    ...order,
    stage: normalizedStage,
    status: normalizedStage,
    paymentStatus: order.paymentStatus || 'Escrow Pending',
    eta: order.eta || 'TBD',
    route: order.route || 'Origin -> Buyer DC',
    incoterm: order.incoterm || 'FOB Origin',
    milestones: Array.isArray(order.milestones) && order.milestones.length
      ? order.milestones
      : buildOrderMilestones(normalizedStage)
  };
}

function getSavedRfqDraft() {
  return safeJSONParse(localStorage.getItem('huhuRfqDraftV1'), null)
    || safeJSONParse(localStorage.getItem('priyaRfqDraftV1'), null);
}

function getSavedMarketplaceDraft() {
  return safeJSONParse(localStorage.getItem('marketplaceRfqDraftV1'), null);
}

function getMarketplaceCart() {
  return safeJSONParse(localStorage.getItem('marketplaceRfqCartV1'), []);
}

function saveRfqDraft(draft) {
  localStorage.setItem('huhuRfqDraftV1', JSON.stringify({
    ...draft,
    savedAt: new Date().toISOString()
  }));
}

function saveMarketplaceDraft(draft) {
  localStorage.setItem('marketplaceRfqDraftV1', JSON.stringify({
    ...draft,
    source: 'marketplace',
    savedAt: new Date().toISOString()
  }));
}

function saveMarketplaceCart(items) {
  localStorage.setItem('marketplaceRfqCartV1', JSON.stringify(items || []));
}

function buildWorkflowStages(negotiations = [], orders = []) {
  const draft = getSavedRfqDraft();
  const recommendations = draft?.supplierIds?.length || draft?.supplierNames?.length || 3;
  const liveNegotiations = negotiations.filter((item) => !['Accepted', 'Completed'].includes(item.status));
  const normalizedOrders = orders.map(normalizeOrder);
  const quoteStage = negotiations.filter((item) => ['Pending', 'Quoted'].includes(item.status)).length;
  const sampleStage = normalizedOrders.filter((item) => item.stage === 'Sample').length;
  const completionStage = normalizedOrders.filter((item) => item.stage === 'Completion').length;

  return [
    { title: '1. Discovery', count: recommendations, detail: 'AI and marketplace discovery lanes' },
    { title: '2. RFQ', count: negotiations.length, detail: 'RFQs launched with supplier shortlist' },
    { title: '3. Quotes', count: quoteStage, detail: 'Commercial quotes waiting for evaluation' },
    { title: '4. Negotiation', count: liveNegotiations.length, detail: 'Counter-offers active on commercial terms' },
    { title: '5. Sample / PO', count: sampleStage || normalizedOrders.length, detail: 'Sample approval and PO release workflow' },
    { title: '6. Completion / Reorder', count: completionStage || normalizedOrders.length, detail: 'Close loop and prepare repeat business' }
  ];
}

function buildLifecycleBoardStages({ currentUser = null, suppliers = [], negotiations = [], orders = [] } = {}) {
  const normalizedOrders = orders.map(normalizeOrder);
  const verifiedSuppliers = negotiations
    .map((item) => suppliers.find((supplier) => supplier.id === item.supplierId))
    .filter(Boolean)
    .filter((supplier, index, list) => supplier.verified && list.findIndex((item) => item.id === supplier.id) === index);

  const stageCounts = {
    Onboarding: currentUser ? 1 : 0,
    Verification: verifiedSuppliers.length,
    Discovery: getSavedRfqDraft()?.supplierIds?.length || getSavedRfqDraft()?.supplierNames?.length || 0,
    RFQ: negotiations.length,
    Quotes: negotiations.filter((item) => ['Pending', 'Quoted'].includes(item.status)).length,
    Negotiation: negotiations.filter((item) => item.status === 'Negotiating').length,
    Sample: normalizedOrders.filter((item) => item.stage === 'Sample').length,
    PO: normalizedOrders.filter((item) => item.stage === 'PO').length,
    'Escrow Payment': normalizedOrders.filter((item) => item.stage === 'Escrow Payment').length,
    Production: normalizedOrders.filter((item) => item.stage === 'Production').length,
    Inspection: normalizedOrders.filter((item) => item.stage === 'Inspection').length,
    Shipping: normalizedOrders.filter((item) => item.stage === 'Shipping').length,
    Customs: normalizedOrders.filter((item) => item.stage === 'Customs').length,
    Delivery: normalizedOrders.filter((item) => item.stage === 'Delivery').length,
    Completion: normalizedOrders.filter((item) => item.stage === 'Completion').length,
    Reorder: normalizedOrders.filter((item) => item.stage === 'Reorder').length
  };

  return [
    { title: 'Onboarding', count: stageCounts.Onboarding, detail: currentUser ? 'Buyer account is active and ready.' : 'User signup and role activation.' },
    { title: 'Verification', count: stageCounts.Verification, detail: 'Supplier verification and compliance checks.' },
    { title: 'Discovery', count: stageCounts.Discovery, detail: 'AI or marketplace discovery shortlist.' },
    { title: 'RFQ', count: stageCounts.RFQ, detail: 'Structured requirement sent to suppliers.' },
    { title: 'Quotes', count: stageCounts.Quotes, detail: 'Quote collection and commercial review.' },
    { title: 'Negotiation', count: stageCounts.Negotiation, detail: 'Terms, lead time, and pricing alignment.' },
    { title: 'Sample', count: stageCounts.Sample, detail: 'Sample evaluation or pre-PO qualification.' },
    { title: 'PO', count: stageCounts.PO, detail: 'Purchase order issuance and confirmation.' },
    { title: 'Escrow Payment', count: stageCounts['Escrow Payment'], detail: 'Escrow funding and release controls.' },
    { title: 'Production', count: stageCounts.Production, detail: 'Factory execution against PO.' },
    { title: 'Inspection', count: stageCounts.Inspection, detail: 'Pre-shipment quality and compliance checks.' },
    { title: 'Shipping', count: stageCounts.Shipping, detail: 'Booking, export docs, and transit.' },
    { title: 'Customs', count: stageCounts.Customs, detail: 'Destination customs processing.' },
    { title: 'Delivery', count: stageCounts.Delivery, detail: 'Final-mile receipt and delivery handoff.' },
    { title: 'Completion', count: stageCounts.Completion, detail: 'Commercial closeout and performance review.' },
    { title: 'Reorder', count: stageCounts.Reorder, detail: 'Repeat sourcing and supplier expansion.' }
  ];
}

function renderLifecycleBoard(stages, target) {
  if (!target) return;
  target.innerHTML = stages.map((stage) => `
    <article class="lifecycle-stage-card">
      <strong>${stage.count}</strong>
      <h4>${stage.title}</h4>
      <p>${stage.detail}</p>
      <span class="badge">Lifecycle Stage</span>
    </article>
  `).join('');
}

function renderWorkflowStages(stages, target) {
  if (!target) return;
  target.innerHTML = stages.map((stage) => `
    <article class="workflow-stage">
      <strong>${stage.count}</strong>
      <h4>${stage.title}</h4>
      <p>${stage.detail}</p>
    </article>
  `).join('');
}

function renderAnalyticsCards(items, target) {
  if (!target) return;
  target.innerHTML = items.map((item) => `
    <article class="analytics-card">
      <h4>${item.label}</h4>
      <strong>${item.value}</strong>
      <p>${item.detail}</p>
    </article>
  `).join('');
}

function renderBarChart(series, target) {
  if (!target) return;
  const values = series.map((item) => Number(item.value) || 0);
  const maxValue = Math.max(...values, 1);
  target.innerHTML = series.map((item) => `
    <div class="chart-row">
      <span class="chart-label">${item.label}</span>
      <div class="chart-track"><div class="chart-bar" style="width:${((Number(item.value) || 0) / maxValue) * 100}%;"></div></div>
      <span class="chart-value">${item.value}</span>
    </div>
  `).join('');
}

function renderDonutChart(series, target) {
  if (!target) return;
  const total = series.reduce((sum, item) => sum + (Number(item.value) || 0), 0) || 1;
  const colors = ['#2a3f9f', '#ff6b35', '#0a9396', '#d4a373'];
  let offset = 0;
  const segments = series.map((item, index) => {
    const value = Number(item.value) || 0;
    const percent = (value / total) * 100;
    const color = colors[index % colors.length];
    const segment = `${color} ${offset}% ${offset + percent}%`;
    offset += percent;
    return { segment, color, ...item };
  });

  target.innerHTML = `
    <div class="chart-donut" data-total="${total}" style="background: conic-gradient(${segments.map((item) => item.segment).join(', ')});"></div>
    <div class="chart-legend">
      ${segments.map((item) => `
        <div class="chart-legend-item">
          <span><span class="chart-dot" style="background:${item.color};"></span>${item.label}</span>
          <strong>${item.value}</strong>
        </div>
      `).join('')}
    </div>
  `;
}

function renderOrderTracker(orders, target, options = {}) {
  const { showActions = false, onAdvance = null, onDeliver = null, onSetStage = null, onReorder = null } = options;
  if (!target) return;
  if (!orders.length) {
    target.innerHTML = '<div class="tracker-card"><h4>No fulfillment lanes yet</h4><p>Orders will appear here after a negotiation is accepted.</p></div>';
    return;
  }

  target.innerHTML = orders.map((rawOrder) => {
    const order = normalizeOrder(rawOrder);
    const isFinalStage = ['Reorder'].includes(order.stage);
    const isDeliveredOrLater = ['Delivery', 'Completion', 'Reorder'].includes(order.stage);
    return `
      <article class="tracker-card">
        <h4>#${order.id || order.orderId || 'New'} · ${order.product}</h4>
        <p>${order.supplier} <i class="fas fa-arrow-right" style="margin:0 6px;"></i> ${order.buyer || 'Buyer'}</p>
        <div class="tracker-meta">
          <span class="badge">${order.incoterm}</span>
          <span class="badge">ETA ${order.eta}</span>
          <span class="badge">${order.paymentStatus}</span>
        </div>
        <span class="status ${statusClass(order.status)}">${order.status}</span>
        <p style="margin-top:10px;">${order.route}</p>
        <div class="tracker-update">${order.lastUpdate || 'Milestone tracking active.'}</div>
        <div class="milestone-row">
          ${order.milestones.map((milestone) => `<span class="milestone-chip ${milestone.status}">${milestone.label}</span>`).join('')}
        </div>
        ${order.history?.length ? `
          <details class="history-log">
            <summary>Audit trail (${order.history.length} events)</summary>
            <ul>
              ${order.history.map((entry) => `
                <li><strong>${escapeHtml(entry.stage)}</strong> · ${escapeHtml(entry.actor)} · <time>${escapeHtml(entry.timestamp)}</time><br><span>${escapeHtml(entry.note)}</span></li>
              `).join('')}
            </ul>
          </details>
        ` : ''}
        ${showActions ? `
          <div class="tracker-actions">
            <button type="button" class="btn btn-outline tracker-set-stage" data-id="${order.id}" data-stage="Sample">Request Sample</button>
            <button type="button" class="btn btn-outline tracker-set-stage" data-id="${order.id}" data-stage="PO">Issue PO</button>
            <button type="button" class="btn btn-outline tracker-set-stage" data-id="${order.id}" data-stage="Escrow Payment">Release Escrow</button>
            <button type="button" class="btn btn-outline tracker-advance" data-id="${order.id}" ${isFinalStage ? 'disabled' : ''}>Advance Stage</button>
            <button type="button" class="btn btn-primary tracker-deliver" data-id="${order.id}" ${isDeliveredOrLater ? 'disabled' : ''}>Mark Delivered</button>
            <button type="button" class="btn btn-primary tracker-reorder" data-id="${order.id}" ${order.stage === 'Completion' || order.stage === 'Reorder' ? '' : 'disabled'}>Create Reorder</button>
          </div>
        ` : ''}
      </article>
    `;
  }).join('');

  if (showActions) {
    $all('.tracker-set-stage', target).forEach((button) => {
      button.addEventListener('click', () => onSetStage?.(Number(button.dataset.id), button.dataset.stage || ''));
    });
    $all('.tracker-advance', target).forEach((button) => {
      button.addEventListener('click', () => onAdvance?.(Number(button.dataset.id)));
    });
    $all('.tracker-deliver', target).forEach((button) => {
      button.addEventListener('click', () => onDeliver?.(Number(button.dataset.id)));
    });
    $all('.tracker-reorder', target).forEach((button) => {
      button.addEventListener('click', () => onReorder?.(Number(button.dataset.id)));
    });
  }
}

function renderSupplierCards(suppliers, target) {
  if (!target) return;

  if (!suppliers.length) {
    target.innerHTML = '<div class="panel-card"><h3>No suppliers found</h3><p>Try broadening your filters or asking HUHU AI for a recommendation.</p></div>';
    return;
  }

  const getSupplierSignals = (supplier) => {
    const base = Number(supplier.id) || 1;
    return {
      years: 4 + ((base * 3) % 17),
      responseRate: 88 + ((base * 2) % 11),
      onTimeRate: 90 + ((base * 3) % 9),
      transactions: 120 + (base * 47)
    };
  };

  const renderCard = (supplier) => {
    const signals = getSupplierSignals(supplier);
    return `
    <article class="directory-card" data-supplier-id="${supplier.id}">
      <div class="directory-thumb" style="background-image:url('${supplier.image || 'https://images.unsplash.com/photo-1520607162513-77705c0f0d4a?auto=format&fit=crop&w=900&q=80'}');"></div>
      <div>
        <div class="directory-top">
          <div>
            <h3>${supplier.name}</h3>
            <div class="meta-row">
              <span class="badge"><i class="fas fa-industry"></i> ${supplier.industry}</span>
              <span class="badge"><i class="fas fa-location-dot"></i> ${supplier.city}</span>
              <span class="badge"><i class="fas fa-flag"></i> ${supplier.country || 'India'}</span>
              ${supplier.verified ? '<span class="badge"><i class="fas fa-shield-check"></i> Verified</span>' : ''}
            </div>
            <div class="supplier-trust-row">
              <span class="supplier-trust-pill"><i class="fas fa-award"></i> ${signals.years}+ years</span>
              <span class="supplier-trust-pill"><i class="fas fa-bolt"></i> ${signals.responseRate}% response rate</span>
              <span class="supplier-trust-pill"><i class="fas fa-truck-fast"></i> ${signals.onTimeRate}% on-time delivery</span>
            </div>
          </div>
          <div class="rating">${'★'.repeat(Math.round(supplier.rating))} ${supplier.rating}</div>
        </div>
        <p class="directory-meta">${supplier.summary}</p>
        <div class="supplier-meta-line">${supplier.moq} MOQ • Lead time ${supplier.leadTime}</div>
        <div class="supplier-kpi-row">
          <div class="supplier-kpi"><strong>${signals.transactions}+</strong><span>Transactions</span></div>
          <div class="supplier-kpi"><strong>${supplier.certifications.length}</strong><span>Certifications</span></div>
          <div class="supplier-kpi"><strong>${supplier.specialties.length}</strong><span>Main products</span></div>
        </div>
        <div class="tag-row" style="margin-top:14px;">
          ${supplier.specialties.map((item) => `<span class="quick-chip">${item}</span>`).join('')}
        </div>
        <div class="inline-actions" style="margin-top:16px;">
          ${supplier.certifications.map((item) => `<span class="check-pill"><i class="fas fa-certificate"></i> ${item}</span>`).join('')}
        </div>
      </div>
      <div class="price-box">
        <span class="deal-badge">Top Deal</span>
        <strong>${supplier.priceRange}</strong>
        <span>MOQ: ${supplier.moq}</span>
        <span>Lead time: ${supplier.leadTime}</span>
        <div class="directory-actions">
          <a class="btn btn-primary" href="negotiate-order.html?supplierId=${supplier.id}">Request Quote</a>
          <button class="btn btn-outline view-products" data-supplier-id="${supplier.id}">View Products</button>
          <button class="btn btn-outline save-supplier" data-id="${supplier.id}">Save</button>
        </div>
      </div>
    </article>
  `;
  };

  const grouped = suppliers.reduce((acc, supplier) => {
    const market = supplier.country || 'India';
    if (!acc[market]) acc[market] = [];
    acc[market].push(supplier);
    return acc;
  }, {});

  const orderedMarkets = ['India', 'United States'];
  const sections = [];

  orderedMarkets.forEach((market) => {
    if (!grouped[market]?.length) return;
    sections.push(`
      <section class="supplier-country-group">
        <div class="supplier-country-head">
          <h3>${market} Suppliers</h3>
          <span>${grouped[market].length} listed</span>
        </div>
        <div class="supplier-country-list">
          ${grouped[market].map(renderCard).join('')}
        </div>
      </section>
    `);
    delete grouped[market];
  });

  Object.keys(grouped).forEach((market) => {
    sections.push(`
      <section class="supplier-country-group">
        <div class="supplier-country-head">
          <h3>${market} Suppliers</h3>
          <span>${grouped[market].length} listed</span>
        </div>
        <div class="supplier-country-list">
          ${grouped[market].map(renderCard).join('')}
        </div>
      </section>
    `);
  });

  target.innerHTML = sections.join('');

  $all('.save-supplier', target).forEach((button) => {
    button.addEventListener('click', () => {
      const saved = safeJSONParse(localStorage.getItem('savedSuppliers'), []);
      const supplier = suppliers.find((item) => String(item.id) === button.dataset.id);
      if (!supplier) return;
      const exists = saved.some((item) => item.id === supplier.id);
      if (!exists) {
        saved.push(supplier);
        localStorage.setItem('savedSuppliers', JSON.stringify(saved));
      }
      button.textContent = 'Saved';
      button.disabled = true;
    });
  });

  $all('.view-products', target).forEach((button) => {
    button.addEventListener('click', () => {
      const supplierId = button.dataset.supplierId;
      const marketProductSupplier = $('#marketProductSupplier');
      if (marketProductSupplier) {
        marketProductSupplier.value = supplierId || '';
        marketProductSupplier.dispatchEvent(new Event('change'));
      }
      const productSection = $('#marketplaceProductsSection');
      productSection?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
}

function renderMarketplaceProducts(products, target) {
  if (!target) return;
  if (!products.length) {
    target.innerHTML = '<div class="panel-card"><h3>No products found</h3><p>Try changing market, category, or supplier filters.</p></div>';
    return;
  }

  target.innerHTML = products.map((product) => `
    <article class="market-product-card">
      <div class="market-product-thumb" style="background-image:url('${product.image || 'https://images.unsplash.com/photo-1520607162513-77705c0f0d4a?auto=format&fit=crop&w=900&q=80'}');"></div>
      <div class="market-product-content">
        <h4>${escapeHtml(product.name)}</h4>
        <p>${escapeHtml(product.description || '')}</p>
        <div class="meta-row">
          <span class="badge"><i class="fas fa-building"></i> ${escapeHtml(product.supplier)}</span>
          <span class="badge"><i class="fas fa-layer-group"></i> ${escapeHtml(product.category)}</span>
          <span class="badge"><i class="fas fa-globe"></i> ${escapeHtml(product.origin || 'India')}</span>
        </div>
        <div class="meta-row">
          <span class="badge">MOQ ${escapeHtml(product.moq)}</span>
          <span class="badge">Lead ${escapeHtml(product.leadTime)}</span>
          <span class="badge">${escapeHtml(product.orders || 0)} orders</span>
        </div>
      </div>
      <div class="market-product-actions">
        <strong>${escapeHtml(product.price)}</strong>
        <span class="rating">${'★'.repeat(Math.max(1, Math.round(Number(product.rating) || 4)))} ${escapeHtml(product.rating || 4)}</span>
        <button type="button" class="btn btn-outline market-add-cart" data-product-id="${product.id}">Add to RFQ Cart</button>
        <button type="button" class="btn btn-primary market-start-negotiation" data-product-id="${product.id}">Start Negotiation</button>
      </div>
    </article>
  `).join('');
}

function updateSupplierMetrics(suppliers) {
  const totalTarget = $('#metricTotalSuppliers');
  const indiaTarget = $('#metricIndiaSuppliers');
  const usTarget = $('#metricUsSuppliers');
  if (!totalTarget || !indiaTarget || !usTarget) return;

  const total = suppliers.length;
  const india = suppliers.filter((supplier) => (supplier.country || '').toLowerCase().includes('india')).length;
  const us = suppliers.filter((supplier) => (supplier.country || '').toLowerCase().includes('united states')).length;

  totalTarget.textContent = String(total);
  indiaTarget.textContent = String(india);
  usTarget.textContent = String(us);
}

async function initSupplierDirectory() {
  const directory = $('#supplierDirectory');
  if (!directory) return;

  const supplierData = await fetchJSON('/suppliers', fallbackSuppliers);
  const productData = await fetchJSON('/products', fallbackProducts);
  const suppliers = supplierData.suppliers || supplierData;
  const products = productData.products || productData;
  updateSupplierMetrics(suppliers);

  const params = new URLSearchParams(window.location.search);
  const supplierIdParam = Number(params.get('supplierId') || 0);
  const supplierKeywordInput = $('#supplierKeyword');
  const supplierQuickSearch = $('#supplierQuickSearch');
  const supplierDepartment = $('#supplierDepartment');
  const supplierMarket = $('#supplierMarket');
  const marketFilter = $('#market');
  const marketTabs = $all('[data-market-tab]');
  const marketProductSearch = $('#marketProductSearch');
  const marketProductCategory = $('#marketProductCategory');
  const marketProductMarket = $('#marketProductMarket');
  const marketProductSupplier = $('#marketProductSupplier');
  const supplierSort = $('#supplierSort');
  const supplierResultSummary = $('#supplierResultSummary');
  const aiProductSearch = $('#aiProductSearch');
  const aiProductSearchBtn = $('#aiProductSearchBtn');
  const aiProductSearchStatus = $('#aiProductSearchStatus');
  const aiSearchChips = $all('[data-ai-query]');
  const marketplaceTarget = $('#marketplaceProducts');
  const cartCountTarget = $('#marketplaceCartCount');
  const cartSupplierTarget = $('#marketplaceCartSuppliers');
  const cartItemsTarget = $('#marketplaceCartItems');
  const startCartBtn = $('#startCartNegotiation');
  const clearCartBtn = $('#clearCartNegotiation');

  let cartItems = getMarketplaceCart();

  const renderCartSummary = () => {
    if (cartCountTarget) cartCountTarget.textContent = String(cartItems.length);
    const supplierSet = new Set(cartItems.map((item) => item.supplierId));
    if (cartSupplierTarget) cartSupplierTarget.textContent = String(supplierSet.size || 0);
    if (!cartItemsTarget) return;

    if (!cartItems.length) {
      cartItemsTarget.innerHTML = '<p class="form-note">No products added yet. Add items from product cards.</p>';
      return;
    }

    cartItemsTarget.innerHTML = cartItems.map((item) => `
      <div class="market-cart-item">
        <span><strong>${escapeHtml(item.name)}</strong> · ${escapeHtml(item.supplier)}</span>
        <button type="button" class="market-cart-remove" data-product-id="${item.id}">Remove</button>
      </div>
    `).join('');

    $all('.market-cart-remove', cartItemsTarget).forEach((button) => {
      button.addEventListener('click', () => {
        cartItems = cartItems.filter((item) => item.id !== Number(button.dataset.productId));
        saveMarketplaceCart(cartItems);
        renderCartSummary();
      });
    });
  };

  if (supplierKeywordInput && params.get('q')) {
    supplierKeywordInput.value = params.get('q');
  }
  if (supplierDepartment && params.get('dept')) {
    supplierDepartment.value = params.get('dept');
  }
  if (supplierMarket && params.get('market')) {
    supplierMarket.value = params.get('market');
  }
  if (marketFilter && params.get('market')) {
    marketFilter.value = params.get('market');
  }
  if (marketProductSupplier && supplierIdParam) {
    marketProductSupplier.value = String(supplierIdParam);
  }

  if (aiProductSearch && params.get('ai')) {
    aiProductSearch.value = params.get('ai');
  }

  const tokenize = (value) => (value || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((token) => token.length > 1);

  const scoreProductFromAiQuery = (product, query) => {
    const trimmed = (query || '').trim().toLowerCase();
    if (!trimmed) return 0;

    const tokens = tokenize(trimmed);
    if (!tokens.length) return 0;

    const name = (product.name || '').toLowerCase();
    const description = (product.description || '').toLowerCase();
    const supplier = (product.supplier || '').toLowerCase();
    const category = (product.category || '').toLowerCase();
    const origin = (product.origin || '').toLowerCase();
    const haystack = `${name} ${description} ${supplier} ${category} ${origin}`;

    let score = 0;

    if (name.includes(trimmed)) score += 12;
    if (description.includes(trimmed)) score += 8;
    if (supplier.includes(trimmed)) score += 4;

    tokens.forEach((token) => {
      if (name.includes(token)) score += 5;
      else if (description.includes(token)) score += 3;
      else if (category.includes(token)) score += 2;
      else if (supplier.includes(token) || origin.includes(token)) score += 1;
    });

    const aiIntentBoosts = [
      { trigger: ['fda', 'supplement', 'capsule', 'tablet', 'pharma'], test: ['pharma', 'supplement', 'fda'] },
      { trigger: ['organic', 'cotton', 'textile', 'apparel'], test: ['textile', 'cotton', 'organic', 'apparel'] },
      { trigger: ['auto', 'cnc', 'forged', 'component'], test: ['auto', 'cnc', 'forged', 'component'] },
      { trigger: ['handicraft', 'decor', 'artisan'], test: ['handicraft', 'decor', 'artisan'] }
    ];

    aiIntentBoosts.forEach((intent) => {
      const hasTrigger = intent.trigger.some((word) => tokens.includes(word));
      const hasIntentMatch = intent.test.some((word) => haystack.includes(word));
      if (hasTrigger && hasIntentMatch) {
        score += 6;
      }
    });

    return score;
  };

  const form = $('#supplierFilterForm');
  if (!form) {
    renderSupplierCards(suppliers, directory);
    renderMarketplaceProducts(products, marketplaceTarget);
    return;
  }

  const highlightSupplierProfileCard = () => {
    if (!supplierIdParam) return;
    const selected = $(`.directory-card[data-supplier-id="${supplierIdParam}"]`, directory);
    if (!selected) return;
    selected.classList.add('supplier-card-focus');
    selected.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const applyFilters = () => {
    const formData = new FormData(form);
    const industry = formData.get('industry')?.toString().trim().toLowerCase();
    const city = formData.get('city')?.toString().trim().toLowerCase();
    const certification = formData.get('certification')?.toString().trim().toLowerCase();
    const market = (formData.get('market')?.toString().trim().toLowerCase() || supplierMarket?.value?.trim().toLowerCase() || '');
    const keyword = supplierKeywordInput?.value?.trim().toLowerCase() || '';
    const dept = supplierDepartment?.value?.trim().toLowerCase() || '';

    const filtered = suppliers.filter((supplier) => {
      const matchesIndustry = !industry || supplier.industry.toLowerCase().includes(industry);
      const matchesCity = !city || supplier.city.toLowerCase().includes(city);
      const matchesMarket = !market || (supplier.country || '').toLowerCase().includes(market);
      const matchesCertification = !certification || supplier.certifications.some((item) => item.toLowerCase().includes(certification));
      const keywordHaystack = `${supplier.name} ${supplier.industry} ${supplier.city} ${supplier.country || ''} ${supplier.summary} ${supplier.specialties.join(' ')} ${supplier.certifications.join(' ')}`.toLowerCase();
      const matchesKeyword = !keyword || keywordHaystack.includes(keyword);
      const matchesDept = !dept || supplier.industry.toLowerCase().includes(dept);
      const matchesSupplierProfile = !supplierIdParam || supplier.id === supplierIdParam;
      return matchesIndustry && matchesCity && matchesMarket && matchesCertification && matchesKeyword && matchesDept && matchesSupplierProfile;
    });

    const sortMode = supplierSort?.value || 'relevance';
    const sortedSuppliers = [...filtered].sort((a, b) => {
      const leadA = Number(String(a.leadTime || '').replace(/[^0-9]/g, '')) || 999;
      const leadB = Number(String(b.leadTime || '').replace(/[^0-9]/g, '')) || 999;
      const moqA = Number(String(a.moq || '').replace(/[^0-9]/g, '')) || 999999;
      const moqB = Number(String(b.moq || '').replace(/[^0-9]/g, '')) || 999999;
      const scoreA = (a.verified ? 20 : 0) + ((Number(a.rating) || 0) * 15) + (120 - Math.min(leadA, 120));
      const scoreB = (b.verified ? 20 : 0) + ((Number(b.rating) || 0) * 15) + (120 - Math.min(leadB, 120));

      if (sortMode === 'rating') return (Number(b.rating) || 0) - (Number(a.rating) || 0);
      if (sortMode === 'lead') return leadA - leadB;
      if (sortMode === 'moq') return moqA - moqB;
      return scoreB - scoreA;
    });

    if (supplierResultSummary) {
      const marketLabel = market ? ` in ${market}` : '';
      supplierResultSummary.textContent = `Showing ${sortedSuppliers.length} suppliers${marketLabel}`;
    }

    renderSupplierCards(sortedSuppliers, directory);
    highlightSupplierProfileCard();

    const productSearch = marketProductSearch?.value?.trim().toLowerCase() || keyword;
    const productCategory = marketProductCategory?.value?.trim().toLowerCase() || dept;
    const productMarket = marketProductMarket?.value?.trim().toLowerCase() || market;
    const productSupplier = Number(marketProductSupplier?.value || 0);
    const aiQuery = aiProductSearch?.value?.trim() || '';
    const baseProducts = products.filter((product) => {
      const haystack = `${product.name} ${product.description || ''} ${product.supplier} ${product.category}`.toLowerCase();
      const matchesSearch = !productSearch || haystack.includes(productSearch);
      const matchesCategory = !productCategory || (product.category || '').toLowerCase().includes(productCategory);
      const matchesMarket = !productMarket || (product.origin || '').toLowerCase().includes(productMarket);
      const matchesSupplier = !productSupplier || Number(product.supplierId) === productSupplier;
      return matchesSearch && matchesCategory && matchesMarket && matchesSupplier;
    });

    const filteredProducts = aiQuery
      ? baseProducts
        .map((product) => ({
          product,
          aiScore: scoreProductFromAiQuery(product, aiQuery)
        }))
        .filter((entry) => entry.aiScore > 0)
        .sort((a, b) => b.aiScore - a.aiScore)
        .map((entry) => entry.product)
      : baseProducts;

    if (aiProductSearchStatus) {
      aiProductSearchStatus.textContent = aiQuery
        ? `AI ranked ${filteredProducts.length} product matches for: "${aiQuery}"`
        : 'AI search is off. Type a request to rank product matches.';
    }

    renderMarketplaceProducts(filteredProducts, marketplaceTarget);

    $all('.market-add-cart', marketplaceTarget).forEach((button) => {
      button.addEventListener('click', () => {
        const selected = filteredProducts.find((item) => item.id === Number(button.dataset.productId));
        if (!selected) return;
        if (!cartItems.some((item) => item.id === selected.id)) {
          cartItems = [...cartItems, selected];
          saveMarketplaceCart(cartItems);
          renderCartSummary();
        }
      });
    });

    $all('.market-start-negotiation', marketplaceTarget).forEach((button) => {
      button.addEventListener('click', () => {
        const selected = filteredProducts.find((item) => item.id === Number(button.dataset.productId));
        if (!selected) return;
        saveMarketplaceDraft({
          supplierIds: [selected.supplierId],
          supplierNames: [selected.supplier],
          product: selected.name,
          quantity: selected.moq,
          targetPrice: selected.price,
          notes: `Interested in ${selected.name}. Please share best quote, lead time, QC process, and payment terms.`,
          category: selected.category,
          market: selected.origin
        });
        window.location.href = `negotiate-order.html?supplierId=${selected.supplierId}`;
      });
    });

    if (marketTabs.length) {
      marketTabs.forEach((tab) => {
        tab.classList.toggle('active', (tab.dataset.marketTab || '') === (marketFilter?.value || supplierMarket?.value || ''));
      });
    }
  };

  renderSupplierCards(suppliers, directory);
  highlightSupplierProfileCard();
  if (marketplaceTarget) {
    renderMarketplaceProducts(products, marketplaceTarget);
  }

  renderCartSummary();

  if (startCartBtn) {
    startCartBtn.addEventListener('click', () => {
      if (!cartItems.length) return;

      const bySupplier = cartItems.reduce((acc, item) => {
        const key = String(item.supplierId);
        if (!acc[key]) acc[key] = [];
        acc[key].push(item);
        return acc;
      }, {});

      const topEntry = Object.entries(bySupplier).sort((a, b) => b[1].length - a[1].length)[0];
      if (!topEntry) return;
      const selectedSupplierId = Number(topEntry[0]);
      const selectedItems = topEntry[1];
      const selectedSupplierName = selectedItems[0]?.supplier || 'Supplier';
      const crossSupplierCount = cartItems.length - selectedItems.length;

      const lines = selectedItems.map((item) => `- ${item.name} | MOQ ${item.moq} | Price ${item.price}`).join('\n');
      const crossSupplierNote = crossSupplierCount > 0
        ? `\n\nNote: ${crossSupplierCount} products from other suppliers are in cart. This negotiation is opened with ${selectedSupplierName}.`
        : '';

      saveMarketplaceDraft({
        supplierIds: [selectedSupplierId],
        supplierNames: [selectedSupplierName],
        product: `Bundled RFQ (${selectedItems.length} SKUs)`,
        quantity: 'Mixed MOQ - see RFQ notes',
        targetPrice: 'Requesting bundled commercial quote',
        notes: `Please quote this bundled RFQ:\n${lines}${crossSupplierNote}`,
        bundleItems: selectedItems,
        market: selectedItems[0]?.origin || 'India'
      });
      window.location.href = `negotiate-order.html?supplierId=${selectedSupplierId}`;
    });
  }

  if (clearCartBtn) {
    clearCartBtn.addEventListener('click', () => {
      cartItems = [];
      saveMarketplaceCart(cartItems);
      renderCartSummary();
    });
  }

  if (marketProductSupplier) {
    marketProductSupplier.innerHTML = '<option value="">All suppliers</option>' + suppliers.map((supplier) => (
      `<option value="${supplier.id}">${supplier.name}</option>`
    )).join('');
  }
  applyFilters();

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    applyFilters();
  });

  if (supplierQuickSearch) {
    supplierQuickSearch.addEventListener('submit', (event) => {
      event.preventDefault();
      applyFilters();
    });
  }

  [marketProductSearch, marketProductCategory, marketProductMarket, marketProductSupplier].forEach((control) => {
    control?.addEventListener('change', applyFilters);
    control?.addEventListener('input', applyFilters);
  });

  supplierSort?.addEventListener('change', applyFilters);

  aiProductSearchBtn?.addEventListener('click', applyFilters);
  aiProductSearch?.addEventListener('input', applyFilters);
  aiProductSearch?.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      applyFilters();
    }
  });

  if (aiSearchChips.length) {
    aiSearchChips.forEach((chip) => {
      chip.addEventListener('click', () => {
        if (!aiProductSearch) return;
        aiProductSearch.value = chip.dataset.aiQuery || '';
        applyFilters();
      });
    });
  }

  if (marketTabs.length) {
    marketTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const value = tab.dataset.marketTab || '';
        if (marketFilter) marketFilter.value = value;
        if (supplierMarket) supplierMarket.value = value;
        applyFilters();
      });
    });
  }
}

async function initProductCatalogPage() {
  const target = $('#productSegments');
  if (!target) return;

  const params = new URLSearchParams(window.location.search);
  const aiQuery = params.get('ai')?.trim() || '';
  const keywordQuery = params.get('q')?.trim() || '';
  const departmentQuery = params.get('dept')?.trim() || '';
  const marketQuery = params.get('market')?.trim() || '';

  const aiPanel = $('#aiTopProductsPanel');
  const aiTopProductsTarget = $('#aiTopProducts');
  const aiTopProductsTitle = $('#aiTopProductsTitle');
  const aiTopProductsHint = $('#aiTopProductsHint');

  const productData = await fetchJSON('/products', fallbackProducts);
  const allProducts = productData.products || productData || [];

  const matchesStaticFilters = (product) => {
    const haystack = `${product.name || ''} ${product.description || ''} ${product.supplier || ''} ${product.category || ''}`.toLowerCase();
    const matchesKeyword = !keywordQuery || haystack.includes(keywordQuery.toLowerCase());
    const matchesDept = !departmentQuery || (product.category || '').toLowerCase().includes(departmentQuery.toLowerCase());
    const matchesMarket = !marketQuery || (product.origin || '').toLowerCase().includes(marketQuery.toLowerCase());
    return matchesKeyword && matchesDept && matchesMarket;
  };

  const products = allProducts.filter(matchesStaticFilters);

  if (!products.length) {
    target.innerHTML = '<div class="panel-card"><h3>No products found</h3><p>Product listings will appear here after suppliers publish their catalog.</p></div>';
    return;
  }

  const tokenize = (value) => (value || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((token) => token.length > 1);

  const scoreProduct = (product, query) => {
    const tokens = tokenize(query);
    if (!tokens.length) return 0;
    const name = (product.name || '').toLowerCase();
    const desc = (product.description || '').toLowerCase();
    const supplier = (product.supplier || '').toLowerCase();
    const category = (product.category || '').toLowerCase();
    const origin = (product.origin || '').toLowerCase();
    const full = `${name} ${desc} ${supplier} ${category} ${origin}`;

    let score = 0;
    tokens.forEach((token) => {
      if (name.includes(token)) score += 6;
      else if (desc.includes(token)) score += 4;
      else if (category.includes(token)) score += 3;
      else if (supplier.includes(token) || origin.includes(token)) score += 2;
    });

    const phrase = query.toLowerCase();
    if (name.includes(phrase)) score += 12;
    if (desc.includes(phrase)) score += 8;
    return score;
  };

  const topQuery = aiQuery || keywordQuery;
  if (aiPanel && aiTopProductsTarget && topQuery) {
    const ranked = products
      .map((product) => ({ product, score: scoreProduct(product, topQuery) }))
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 8)
      .map((entry) => entry.product);

    if (ranked.length) {
      aiPanel.removeAttribute('hidden');
      if (aiTopProductsTitle) aiTopProductsTitle.textContent = 'Top AI Product Matches';
      if (aiTopProductsHint) aiTopProductsHint.textContent = `Showing ${ranked.length} ranked products for "${topQuery}".`;
      aiTopProductsTarget.innerHTML = ranked.map((product) => `
        <article class="market-product-card">
          <div class="market-product-thumb" style="background-image:url('${product.image || 'https://images.unsplash.com/photo-1520607162513-77705c0f0d4a?auto=format&fit=crop&w=900&q=80'}');"></div>
          <div class="market-product-content">
            <h4>${escapeHtml(product.name || 'Product')}</h4>
            <p>${escapeHtml(product.description || 'No description available.')}</p>
            <div class="meta-row">
              <span class="badge"><i class="fas fa-building"></i> ${escapeHtml(product.supplier || 'Supplier')}</span>
              <span class="badge"><i class="fas fa-layer-group"></i> ${escapeHtml(product.category || 'Other')}</span>
            </div>
          </div>
          <div class="market-product-actions">
            <strong>${escapeHtml(product.price || 'Quote')}</strong>
            <a class="btn btn-primary" href="suppliers.html?supplierId=${encodeURIComponent(String(product.supplierId || ''))}">View Supplier Profile</a>
            <a class="btn btn-outline" href="negotiate-order.html?supplierId=${encodeURIComponent(String(product.supplierId || ''))}">Start RFQ</a>
          </div>
        </article>
      `).join('');
    } else {
      aiPanel.removeAttribute('hidden');
      if (aiTopProductsTitle) aiTopProductsTitle.textContent = 'Top AI Product Matches';
      if (aiTopProductsHint) aiTopProductsHint.textContent = `No ranked matches found for "${topQuery}". Showing full catalog below.`;
      aiTopProductsTarget.innerHTML = '<div class="panel-card"><h3>No direct matches</h3><p>Try a broader query such as category + capability + MOQ.</p></div>';
    }
  }

  const slugify = (value) => String(value || '')
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  const grouped = products.reduce((acc, product) => {
    const key = product.category || 'Other';
    if (!acc[key]) acc[key] = [];
    acc[key].push(product);
    return acc;
  }, {});

  const segments = Object.entries(grouped)
    .sort((a, b) => b[1].length - a[1].length)
    .map(([segment, items]) => {
      const segmentId = `segment-${slugify(segment)}`;
      const cards = items.map((product) => `
        <article class="market-product-card">
          <div class="market-product-thumb" style="background-image:url('${product.image || 'https://images.unsplash.com/photo-1520607162513-77705c0f0d4a?auto=format&fit=crop&w=900&q=80'}');"></div>
          <div class="market-product-content">
            <h4>${escapeHtml(product.name || 'Product')}</h4>
            <p>${escapeHtml(product.description || 'No description available.')}</p>
            <div class="meta-row">
              <span class="badge"><i class="fas fa-building"></i> ${escapeHtml(product.supplier || 'Supplier')}</span>
              <span class="badge"><i class="fas fa-globe"></i> ${escapeHtml(product.origin || 'India')}</span>
            </div>
            <div class="meta-row">
              <span class="badge">MOQ ${escapeHtml(product.moq || '-')}</span>
              <span class="badge">Lead ${escapeHtml(product.leadTime || '-')}</span>
              <span class="badge">Rating ${escapeHtml(String(product.rating || '4.7'))}</span>
            </div>
          </div>
          <div class="market-product-actions">
            <strong>${escapeHtml(product.price || 'Quote')}</strong>
            <a class="btn btn-primary" href="suppliers.html?supplierId=${encodeURIComponent(String(product.supplierId || ''))}">View Supplier</a>
            <a class="btn btn-outline" href="negotiate-order.html?supplierId=${encodeURIComponent(String(product.supplierId || ''))}">Start RFQ</a>
          </div>
        </article>
      `).join('');

      return `
        <section class="supplier-country-group" id="${segmentId}">
          <div class="supplier-country-head">
            <h3>${escapeHtml(segment)}</h3>
            <span>${items.length} products</span>
          </div>
          <div class="market-product-grid">
            ${cards}
          </div>
        </section>
      `;
    }).join('');

  target.innerHTML = segments;
}

function initMarketplaceSearch() {
  const form = $('#marketSearchForm');
  if (form) {
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      const query = $('#marketSearchInput')?.value?.trim() || '';
      const dept = $('#marketDepartment')?.value?.trim() || '';
      const market = $('#marketSource')?.value?.trim() || '';

      const requirement = [query, dept, market].filter(Boolean).join(', ');
      const fallback = buildFallbackAgentReply(requirement || query || 'Supplier product search');
      const aiResult = await postJSON('/ai/match', {
        requirement: requirement || query || 'Supplier product search',
        industry: dept,
        budget: ''
      }, fallback);

      const params = new URLSearchParams();
      if (query) params.set('q', query);
      if (dept) params.set('dept', dept);
      if (market) params.set('market', market);
      const aiQuery = (aiResult?.rfqDraft?.notes || query || '').trim();
      if (aiQuery) params.set('ai', aiQuery);
      window.location.href = `pages/products.html${params.toString() ? `?${params.toString()}` : ''}`;
    });
  }
}

function initHorizontalScrollers() {
  const wrappers = $all('.ali-scroll-wrap');
  if (!wrappers.length) return;

  wrappers.forEach((wrapper) => {
    const scroller = $('[data-scroller]', wrapper);
    const leftBtn = $('.ali-scroll-btn.left', wrapper);
    const rightBtn = $('.ali-scroll-btn.right', wrapper);
    if (!scroller || !leftBtn || !rightBtn) return;

    const scrollByAmount = () => Math.max(240, Math.round(scroller.clientWidth * 0.8));

    leftBtn.addEventListener('click', () => {
      scroller.scrollBy({ left: -scrollByAmount(), behavior: 'smooth' });
    });

    rightBtn.addEventListener('click', () => {
      scroller.scrollBy({ left: scrollByAmount(), behavior: 'smooth' });
    });
  });
}

function initInquiryDrawer() {
  const trigger = $('#aliInquiryTrigger');
  const drawer = $('#aliInquiryDrawer');
  const closeBtn = $('#aliInquiryClose');
  const backdrop = $('#aliDrawerBackdrop');
  const count = $('#aliInquiryCount');
  const itemsTarget = $('#aliInquiryItems');
  if (!trigger || !drawer || !closeBtn || !backdrop || !count || !itemsTarget) return;

  let items = safeJSONParse(localStorage.getItem('inquiryBasket'), []);

  const setOpen = (nextOpen) => {
    drawer.classList.toggle('open', nextOpen);
    drawer.setAttribute('aria-hidden', String(!nextOpen));
    if (nextOpen) {
      backdrop.removeAttribute('hidden');
      document.body.style.overflow = 'hidden';
    } else {
      backdrop.setAttribute('hidden', 'hidden');
      document.body.style.overflow = '';
    }
  };

  const persist = () => {
    localStorage.setItem('inquiryBasket', JSON.stringify(items));
  };

  const render = () => {
    count.textContent = String(items.length);
    if (!items.length) {
      itemsTarget.innerHTML = '<p class="ali-empty">No items yet. Add products or suppliers from this page.</p>';
      return;
    }

    itemsTarget.innerHTML = items.map((item) => `
      <div class="ali-drawer-item">
        <div>
          <strong>${item.title}</strong>
          <span>${item.type} inquiry</span>
        </div>
        <button type="button" class="ali-remove-item" data-id="${item.id}">Remove</button>
      </div>
    `).join('');

    $all('.ali-remove-item', itemsTarget).forEach((button) => {
      button.addEventListener('click', () => {
        items = items.filter((item) => item.id !== button.dataset.id);
        persist();
        render();
      });
    });
  };

  $all('.ali-add-inquiry').forEach((button) => {
    button.addEventListener('click', () => {
      const title = button.dataset.title?.trim();
      const type = button.dataset.type?.trim() || 'Item';
      if (!title) return;
      const id = `${type}-${title}`;
      const exists = items.some((item) => item.id === id);
      if (!exists) {
        items.push({ id, title, type });
        persist();
        render();
      }
      setOpen(true);
    });
  });

  trigger.addEventListener('click', () => setOpen(true));
  closeBtn.addEventListener('click', () => setOpen(false));
  backdrop.addEventListener('click', () => setOpen(false));

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && drawer.classList.contains('open')) {
      setOpen(false);
    }
  });

  render();
}

function hydrateRoleSelection(role) {
  const hiddenRoleInput = $('#selectedRole');
  const radioCards = $all('.radio-card');
  if (!hiddenRoleInput || !radioCards.length) return;

  const setRole = (nextRole) => {
    hiddenRoleInput.value = nextRole;
    radioCards.forEach((card) => card.classList.toggle('active', card.dataset.role === nextRole));
  };

  radioCards.forEach((card) => {
    card.addEventListener('click', () => setRole(card.dataset.role));
  });

  setRole(role || hiddenRoleInput.value || radioCards[0].dataset.role);
}

function initRegisterPage() {
  const form = $('#registerForm');
  if (!form) return;

  const params = new URLSearchParams(window.location.search);
  hydrateRoleSelection(params.get('role') || 'client');

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const formData = new FormData(form);
    const payload = Object.fromEntries(formData.entries());
    const fallback = {
      success: true,
      user: {
        name: payload.fullName,
        email: payload.email,
        role: payload.role,
        company: payload.company
      }
    };

    const result = await postJSON('/auth/register', payload, fallback);
    if (!result.success) {
      alert(result.message || 'Unable to create account right now.');
      return;
    }

    localStorage.setItem('currentUser', JSON.stringify(result.user));
    window.location.href = payload.role === 'supplier'
      ? 'negotiate-order.html?role=supplier'
      : 'negotiate-order.html?role=client';
  });
}

function initLoginPage() {
  const form = $('#loginForm');
  if (!form) return;

  const roleInput = $('#loginRole');
  const roleCards = $all('.login-role-card', form);
  const countryInput = $('#loginCountry');
  const countryCards = $all('.login-country-card', form);
  const emailInput = $('#email', form);

  const setLoginRole = (nextRole) => {
    if (!roleInput) return;
    roleInput.value = nextRole;
    roleCards.forEach((card) => card.classList.toggle('active', card.dataset.role === nextRole));

    if (emailInput && (emailInput.value === 'buyer@biztransglobaltrading.com' || emailInput.value === 'supplier@biztransglobaltrading.com')) {
      emailInput.value = nextRole === 'supplier'
        ? 'supplier@biztransglobaltrading.com'
        : 'buyer@biztransglobaltrading.com';
    }
  };

  const setLoginCountry = (nextCountry) => {
    if (!countryInput) return;
    countryInput.value = nextCountry;
    countryCards.forEach((card) => card.classList.toggle('active', card.dataset.country === nextCountry));
  };

  if (roleInput && roleCards.length) {
    const params = new URLSearchParams(window.location.search);
    const requestedRole = params.get('role');
    const initialRole = requestedRole === 'supplier' ? 'supplier' : (roleInput.value || 'client');
    setLoginRole(initialRole);

    roleCards.forEach((card) => {
      card.addEventListener('click', () => {
        setLoginRole(card.dataset.role || 'client');
      });
    });
  }

  if (countryInput && countryCards.length) {
    setLoginCountry(countryInput.value || 'United States');
    countryCards.forEach((card) => {
      card.addEventListener('click', () => setLoginCountry(card.dataset.country));
    });
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const formData = new FormData(form);
    const payload = Object.fromEntries(formData.entries());
    const fallback = {
      success: true,
      user: {
        name: payload.email.split('@')[0].replace('.', ' '),
        email: payload.email,
        role: payload.role,
        country: payload.country || 'United States'
      }
    };

    const result = await postJSON('/auth/login', payload, fallback);
    if (!result.success) {
      alert(result.message || 'Login failed.');
      return;
    }

    // Merge country selection (form value takes precedence over server response)
    const userToStore = { ...result.user, country: payload.country || result.user.country || 'United States' };
    localStorage.setItem('currentUser', JSON.stringify(userToStore));
    window.location.href = userToStore.role === 'supplier'
      ? 'negotiate-order.html?role=supplier'
      : 'negotiate-order.html?role=client';
  });
}

function renderKpis(kpis, target) {
  if (!target) return;
  target.innerHTML = kpis.map((item) => `
    <div class="kpi-card">
      <h4>${item.label}</h4>
      <strong>${item.value}</strong>
      <span>${item.delta}</span>
    </div>
  `).join('');
}

function renderTable(rows, target, firstKey) {
  if (!target) return;
  target.innerHTML = rows.map((row) => `
    <tr>
      <td>${row[firstKey]}</td>
      <td>${row.product || row.requirement}</td>
      <td>${row.value}</td>
      <td><span class="status ${String(row.status).toLowerCase().replace(/\s+/g, '')}">${row.status}</span></td>
    </tr>
  `).join('');
}

async function initClientDashboard() {
  const kpiTarget = $('#clientKpis');
  if (!kpiTarget) return;

  const data = await fetchJSON('/dashboard/client', fallbackClientDashboard);
  const orderData = await fetchJSON('/orders', fallbackOrders);
  const negotiationData = await fetchJSON('/negotiations', fallbackNegotiations);
  const orders = (orderData.orders || orderData || []).map(normalizeOrder);
  const negotiations = negotiationData.negotiations || negotiationData || [];

  renderKpis(data.kpis || fallbackClientDashboard.kpis, kpiTarget);
  renderWorkflowStages(buildWorkflowStages(negotiations, orders), $('#buyerWorkflowOverview'));
  renderAnalyticsCards(data.analytics || fallbackClientDashboard.analytics, $('#clientAnalyticsGrid'));
  renderOrderTracker(data.shipments?.length ? data.shipments : orders, $('#clientShipmentTracker'));
  renderBarChart(data.chartSeries?.funnel || fallbackClientDashboard.chartSeries.funnel, $('#clientFunnelChart'));
  renderDonutChart(data.chartSeries?.marketMix || fallbackClientDashboard.chartSeries.marketMix, $('#clientMarketMixChart'));

  const funnelBody = $('#clientFunnelBody');
  if (funnelBody) {
    const funnelRows = data.funnel || fallbackClientDashboard.funnel;
    funnelBody.innerHTML = funnelRows.map((row) => `
      <tr>
        <td>${row.stage}</td>
        <td>${row.volume}</td>
        <td>${row.conversion}</td>
        <td>${row.notes}</td>
      </tr>
    `).join('');
  }

  const ordersBody = $('#clientOrdersBody');
  if (ordersBody) {
    ordersBody.innerHTML = orders.map((order) => `
      <tr>
        <td>#${order.id}</td>
        <td>${order.supplier}</td>
        <td>${order.product}</td>
        <td>${order.value}</td>
        <td><span class="status ${statusClass(order.status)}">${order.status}</span></td>
        <td>${order.eta}</td>
      </tr>
    `).join('');
  }

  const user = safeJSONParse(localStorage.getItem('currentUser'), null);
  const nameTarget = $('#dashboardUserName');
  if (nameTarget && user?.name) nameTarget.textContent = user.name;

  const exportLink = $('#clientExportAnalytics');
  if (exportLink) exportLink.href = `${API_BASE}/dashboard/client/export.csv`;
}

async function initSupplierDashboard() {
  const kpiTarget = $('#supplierKpis');
  if (!kpiTarget) return;

  const data = await fetchJSON('/dashboard/supplier', fallbackSupplierDashboard);
  const orderData = await fetchJSON('/orders', fallbackOrders);
  const supplierData = await fetchJSON('/suppliers', fallbackSuppliers);
  const suppliers = supplierData.suppliers || supplierData || fallbackSuppliers;
  const productData = await fetchJSON('/products', fallbackProducts);
  let orders = (orderData.orders || orderData || data.orders || fallbackSupplierDashboard.orders).map(normalizeOrder);
  let products = productData.products || productData || fallbackProducts;
  renderKpis(data.kpis || fallbackSupplierDashboard.kpis, kpiTarget);
  renderTable(data.inquiries || fallbackSupplierDashboard.inquiries, $('#supplierInquiryBody'), 'buyer');
  renderAnalyticsCards(data.analytics || fallbackSupplierDashboard.analytics, $('#supplierAnalyticsGrid'));
  renderBarChart(data.chartSeries?.quoteStages || fallbackSupplierDashboard.chartSeries.quoteStages, $('#supplierQuoteChart'));
  renderBarChart(data.chartSeries?.executionStages || fallbackSupplierDashboard.chartSeries.executionStages, $('#supplierExecutionChart'));

  const user = safeJSONParse(localStorage.getItem('currentUser'), null);
  const userIdentity = `${user?.name || ''} ${user?.company || ''}`.toLowerCase().trim();
  const nameTarget = $('#supplierUserName');
  if (nameTarget && user?.name) nameTarget.textContent = user.name;

  const productForm = $('#supplierProductForm');
  const productListTarget = $('#supplierProductList');
  const productResetBtn = $('#supplierProductReset');
  const productSubmitBtn = $('#supplierProductSubmit');
  const productImageUrlInput = $('#supplierProductImage');
  const productImageFileInput = $('#supplierProductImageFile');
  const productImagePreview = $('#supplierProductImagePreview');
  const productImageSize = $('#supplierProductImageSize');
  const productValidation = $('#supplierProductValidation');

  const getVisibleProducts = () => {
    if (!userIdentity) return products;
    const bySupplierName = products.filter((item) => `${item.supplier || ''}`.toLowerCase().includes(userIdentity));
    if (bySupplierName.length) return bySupplierName;
    if (user?.email) {
      const byEmail = products.filter((item) => (item.supplierEmail || '') === user.email);
      if (byEmail.length) return byEmail;
    }
    return products;
  };

  const resetProductForm = () => {
    if (!productForm) return;
    productForm.reset();
    const hiddenId = $('#supplierProductId', productForm);
    if (hiddenId) hiddenId.value = '';
    if (productImageFileInput) productImageFileInput.value = '';
    if (productImagePreview) {
      productImagePreview.classList.remove('has-image');
      productImagePreview.innerHTML = 'No image selected';
    }
    if (productImageSize) {
      productImageSize.textContent = 'No image selected';
    }
    if (productValidation) {
      productValidation.setAttribute('hidden', 'hidden');
      productValidation.textContent = '';
    }
    if (productSubmitBtn) productSubmitBtn.textContent = 'Publish Product';
  };

  const setPreviewImage = (src) => {
    if (!productImagePreview) return;
    if (!src) {
      productImagePreview.classList.remove('has-image');
      productImagePreview.innerHTML = 'No image selected';
      return;
    }
    productImagePreview.classList.add('has-image');
    productImagePreview.innerHTML = `<img src="${escapeHtml(src)}" alt="Product preview" />`;
  };

  const formatBytes = (bytes) => {
    if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const estimateDataUrlBytes = (dataUrl) => {
    const base64 = String(dataUrl || '').split(',')[1] || '';
    if (!base64) return 0;
    const padding = (base64.match(/=*$/) || [''])[0].length;
    return Math.max(0, Math.floor((base64.length * 3) / 4) - padding);
  };

  const setImageSizeLabel = (text, state = 'neutral') => {
    if (!productImageSize) return;
    productImageSize.textContent = text;
    productImageSize.classList.remove('supplier-image-size-ok', 'supplier-image-size-warn');
    if (state === 'ok') {
      productImageSize.classList.add('supplier-image-size-ok');
    } else if (state === 'warn') {
      productImageSize.classList.add('supplier-image-size-warn');
    }
  };

  const validateProductPayload = (payload) => {
    const priceOk = /^\$?\d+(?:,\d{3})*(?:\.\d{1,2})?(?:\s*\/\s*[A-Za-z]+)?$/.test((payload.price || '').trim());
    const moqOk = /^\d{1,3}(?:,\d{3})*(?:\s+[A-Za-z]+)?$/.test((payload.moq || '').trim());
    const leadOk = /^\d+\s*(day|days|week|weeks)$/.test((payload.leadTime || '').trim().toLowerCase());

    if (!priceOk) return 'Price format should look like $8.90/unit or 2050/ton.';
    if (!moqOk) return 'MOQ format should look like 2000 units or 2 tons.';
    if (!leadOk) return 'Lead time format should look like 14 days or 2 weeks.';
    return '';
  };

  const PRODUCT_IMAGE_LIMIT_BYTES = 2 * 1024 * 1024;
  const PRODUCT_IMAGE_TARGET_BYTES = 600 * 1024;
  const PRODUCT_IMAGE_MAX_DIMENSION = 1400;

  const readFileAsDataUrl = (file) => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Unable to read image file.'));
    reader.readAsDataURL(file);
  });

  const loadImage = (src) => new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Unable to load image for compression.'));
    image.src = src;
  });

  const compressProductImage = async (file) => {
    if (file.size > PRODUCT_IMAGE_LIMIT_BYTES) {
      throw new Error('Image is too large. Max file size is 2 MB.');
    }

    const rawDataUrl = await readFileAsDataUrl(file);
    if (file.size <= PRODUCT_IMAGE_TARGET_BYTES) {
      return rawDataUrl;
    }

    const image = await loadImage(rawDataUrl);
    const scale = Math.min(1, PRODUCT_IMAGE_MAX_DIMENSION / Math.max(image.width, image.height));
    const width = Math.max(1, Math.round(image.width * scale));
    const height = Math.max(1, Math.round(image.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Unable to access image canvas context.');
    }
    context.drawImage(image, 0, 0, width, height);

    let quality = 0.9;
    let compressed = canvas.toDataURL('image/jpeg', quality);
    while (compressed.length * 0.75 > PRODUCT_IMAGE_TARGET_BYTES && quality > 0.5) {
      quality -= 0.1;
      compressed = canvas.toDataURL('image/jpeg', quality);
    }
    return compressed;
  };

  const rerenderProductList = () => {
    if (!productListTarget) return;
    const visibleProducts = getVisibleProducts();
    if (!visibleProducts.length) {
      productListTarget.innerHTML = '<div class="panel-card"><h3>No products yet</h3><p>Use the form above to publish your first catalog item.</p></div>';
      return;
    }

    renderMarketplaceProducts(visibleProducts, productListTarget);

    $all('.market-product-card', productListTarget).forEach((card) => {
      const actionWrap = $('.market-product-actions', card);
      if (!actionWrap) return;
      const startBtn = $('.market-start-negotiation', actionWrap);
      const addBtn = $('.market-add-cart', actionWrap);
      const productId = Number(startBtn?.dataset.productId || addBtn?.dataset.productId || 0);
      if (startBtn) startBtn.remove();
      if (addBtn) addBtn.remove();
      if (!productId) return;

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'btn btn-outline';
      editBtn.textContent = 'Edit';
      editBtn.addEventListener('click', () => {
        const product = products.find((item) => item.id === productId);
        if (!product || !productForm) return;
        $('#supplierProductId', productForm).value = String(product.id);
        $('#supplierProductName', productForm).value = product.name || '';
        $('#supplierProductCategory', productForm).value = product.category || '';
        $('#supplierProductPrice', productForm).value = product.price || '';
        $('#supplierProductMoq', productForm).value = product.moq || '';
        $('#supplierProductLead', productForm).value = product.leadTime || '';
        $('#supplierProductImage', productForm).value = product.image || '';
        if (productImageFileInput) productImageFileInput.value = '';
        setPreviewImage(product.image || '');
        if ((product.image || '').startsWith('data:image/')) {
          const storedBytes = estimateDataUrlBytes(product.image);
          setImageSizeLabel(
            `Stored image size: ${formatBytes(storedBytes)} (target ${formatBytes(PRODUCT_IMAGE_TARGET_BYTES)})`,
            storedBytes <= PRODUCT_IMAGE_TARGET_BYTES ? 'ok' : 'warn'
          );
        } else if (product.image) {
          setImageSizeLabel('Stored image source: external URL', 'neutral');
        } else {
          setImageSizeLabel('No image selected', 'neutral');
        }
        $('#supplierProductDescription', productForm).value = product.description || '';
        if (productValidation) {
          productValidation.setAttribute('hidden', 'hidden');
          productValidation.textContent = '';
        }
        if (productSubmitBtn) productSubmitBtn.textContent = 'Save Changes';
        productForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });

      const deleteBtn = document.createElement('button');
      deleteBtn.type = 'button';
      deleteBtn.className = 'btn btn-outline';
      deleteBtn.textContent = 'Delete';
      deleteBtn.addEventListener('click', async () => {
        if (!user?.email) {
          alert('Please log in as a supplier to delete products.');
          return;
        }
        const fallback = { success: true, deletedId: productId };
        const result = await deleteJSON(`/products/${productId}?actorEmail=${encodeURIComponent(user.email)}`, fallback);
        if (!result.success) {
          alert(result.message || 'Unable to delete product right now.');
          return;
        }
        products = products.filter((item) => item.id !== productId);
        rerenderProductList();
      });

      actionWrap.appendChild(editBtn);
      actionWrap.appendChild(deleteBtn);
    });
  };

  const getVisibleOrders = () => (userIdentity
    ? orders.filter((item) => `${item.supplier}`.toLowerCase().includes(userIdentity))
    : orders);

  const rerenderSupplierTracker = () => {
    const visibleOrders = getVisibleOrders();
    renderOrderTracker(visibleOrders.length ? visibleOrders : orders, $('#supplierOrderTracker'), {
      showActions: true,
      onSetStage: async (orderId, stage) => {
        const currentOrder = orders.find((item) => item.id === orderId);
        const fallback = { success: true, order: normalizeOrder({ ...currentOrder, stage, status: stage, milestones: buildOrderMilestones(stage) }) };
        const result = await postJSON(`/orders/${orderId}/update`, { action: 'set_stage', stage, actor: user?.name || 'Supplier', actorEmail: user?.email || '' }, fallback);
        if (!result.success) {
          alert(result.message || 'Unable to set lifecycle stage right now.');
          return;
        }
        orders = orders.map((item) => (item.id === orderId ? normalizeOrder(result.order) : item));
        rerenderSupplierTracker();
      },
      onAdvance: async (orderId) => {
        const currentOrder = orders.find((item) => item.id === orderId);
        const currentStages = ['Order Placed', 'Deposit Paid', 'Production', 'Quality Review', 'Booked', 'In Transit', 'Customs Clearance', 'Delivered'];
        const currentIndex = currentStages.indexOf(currentOrder?.stage || currentOrder?.status || 'Order Placed');
        const nextStage = currentStages[Math.min(currentIndex + 1, currentStages.length - 1)];
        const fallback = { success: true, order: normalizeOrder({ ...currentOrder, stage: nextStage, status: nextStage, milestones: buildOrderMilestones(nextStage) }) };
        const result = await postJSON(`/orders/${orderId}/update`, { action: 'advance', actor: user?.name || 'Supplier', actorEmail: user?.email || '' }, fallback);
        if (!result.success) {
          alert(result.message || 'Unable to update order right now.');
          return;
        }
        orders = orders.map((item) => (item.id === orderId ? normalizeOrder(result.order) : item));
        rerenderSupplierTracker();
      },
      onDeliver: async (orderId) => {
        const currentOrder = orders.find((item) => item.id === orderId);
        const fallback = { success: true, order: normalizeOrder({ ...currentOrder, stage: 'Delivered', status: 'Delivered', paymentStatus: 'Paid', lastUpdate: 'Supplier marked the order as delivered.', milestones: buildOrderMilestones('Delivered') }) };
        const result = await postJSON(`/orders/${orderId}/update`, { action: 'deliver', actor: user?.name || 'Supplier', actorEmail: user?.email || '' }, fallback);
        if (!result.success) {
          alert(result.message || 'Unable to mark delivery right now.');
          return;
        }
        orders = orders.map((item) => (item.id === orderId ? normalizeOrder(result.order) : item));
        rerenderSupplierTracker();
      },
      onReorder: async (orderId) => {
        const result = await postJSON(`/orders/${orderId}/update`, { action: 'reorder', actor: user?.name || 'Supplier', actorEmail: user?.email || '' }, { success: false, message: 'Only order owner can create reorder lane.' });
        if (!result.success) {
          alert(result.message || 'Unable to create reorder lane right now.');
          return;
        }
        alert('Reorder lane created. Buyer can continue in Negotiate & Order.');
      }
    });
  };

  rerenderSupplierTracker();
  rerenderProductList();

  if (productResetBtn) {
    productResetBtn.addEventListener('click', resetProductForm);
  }

  if (productImageUrlInput) {
    productImageUrlInput.addEventListener('input', () => {
      if (productImageFileInput?.files?.length) return;
      const current = productImageUrlInput.value.trim();
      setPreviewImage(current);
      if (!current) {
        setImageSizeLabel('No image selected', 'neutral');
      } else if (current.startsWith('data:image/')) {
        const currentBytes = estimateDataUrlBytes(current);
        setImageSizeLabel(
          `Current image size: ${formatBytes(currentBytes)} (target ${formatBytes(PRODUCT_IMAGE_TARGET_BYTES)})`,
          currentBytes <= PRODUCT_IMAGE_TARGET_BYTES ? 'ok' : 'warn'
        );
      } else {
        setImageSizeLabel('Current image source: external URL', 'neutral');
      }
    });
  }

  if (productImageFileInput) {
    productImageFileInput.addEventListener('change', async () => {
      const file = productImageFileInput.files?.[0];
      if (!file) {
        if (productImageUrlInput) setPreviewImage(productImageUrlInput.value.trim());
        return;
      }
      if (!/^image\/(png|jpe?g|webp)$/i.test(file.type)) {
        if (productValidation) {
          productValidation.textContent = 'Only PNG, JPG, or WebP images are allowed.';
          productValidation.removeAttribute('hidden');
        }
        productImageFileInput.value = '';
        return;
      }

      try {
        const result = await compressProductImage(file);
        if (productImageUrlInput) productImageUrlInput.value = result;
        setPreviewImage(result);
        const compressedBytes = estimateDataUrlBytes(result);
        const originalBytes = file.size || 0;
        if (originalBytes > compressedBytes && compressedBytes > 0) {
          const reduction = Math.max(0, Math.round((1 - compressedBytes / originalBytes) * 100));
          setImageSizeLabel(
            `Compressed: ${formatBytes(originalBytes)} -> ${formatBytes(compressedBytes)} (${reduction}% smaller) | target ${formatBytes(PRODUCT_IMAGE_TARGET_BYTES)}`,
            compressedBytes <= PRODUCT_IMAGE_TARGET_BYTES ? 'ok' : 'warn'
          );
        } else {
          const finalBytes = compressedBytes || originalBytes;
          setImageSizeLabel(
            `Image size: ${formatBytes(finalBytes)} | target ${formatBytes(PRODUCT_IMAGE_TARGET_BYTES)}`,
            finalBytes <= PRODUCT_IMAGE_TARGET_BYTES ? 'ok' : 'warn'
          );
        }
        if (productValidation) {
          productValidation.setAttribute('hidden', 'hidden');
          productValidation.textContent = '';
        }
      } catch (error) {
        if (productValidation) {
          productValidation.textContent = error instanceof Error ? error.message : 'Unable to process image upload.';
          productValidation.removeAttribute('hidden');
        }
        productImageFileInput.value = '';
        if (productImageUrlInput) {
          const current = productImageUrlInput.value.trim();
          setPreviewImage(current);
          if (!current) setImageSizeLabel('No image selected', 'neutral');
        }
      }
    });
  }

  if (productForm) {
    productForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (!user?.email) {
        alert('Please log in as a supplier to manage products.');
        return;
      }

      const formData = new FormData(productForm);
      const editingId = Number(formData.get('productId') || 0);
      const payload = {
        supplierId: 1,
        supplier: user.company || user.name || 'Supplier',
        name: formData.get('name')?.toString() || '',
        category: formData.get('category')?.toString() || '',
        price: formData.get('price')?.toString() || '',
        moq: formData.get('moq')?.toString() || '',
        leadTime: formData.get('leadTime')?.toString() || '',
        origin: user.country || 'India',
        image: formData.get('image')?.toString() || '',
        description: formData.get('description')?.toString() || '',
        actorEmail: user.email
      };

      const supplierMatch = suppliers.find((item) => {
        const label = `${item.name} ${item.city} ${item.industry}`.toLowerCase();
        const identity = `${user?.company || ''} ${user?.name || ''}`.toLowerCase();
        return identity && label.includes(identity.trim());
      });
      if (supplierMatch) {
        payload.supplierId = supplierMatch.id;
        payload.supplier = supplierMatch.name;
        payload.origin = supplierMatch.country || payload.origin;
      }

      if (!payload.name.trim() || !payload.category.trim() || !payload.price.trim()) return;

      const validationMessage = validateProductPayload(payload);
      if (validationMessage) {
        if (productValidation) {
          productValidation.textContent = validationMessage;
          productValidation.removeAttribute('hidden');
        }
        return;
      }

      if (productValidation) {
        productValidation.setAttribute('hidden', 'hidden');
        productValidation.textContent = '';
      }

      if (editingId) {
        const fallback = { success: true, product: { ...products.find((item) => item.id === editingId), ...payload, id: editingId } };
        const result = await putJSON(`/products/${editingId}`, payload, fallback);
        if (!result.success) {
          alert(result.message || 'Unable to update product right now.');
          return;
        }
        products = products.map((item) => (item.id === editingId ? result.product : item));
      } else {
        const fallback = { success: true, product: { ...payload, id: Math.floor(Math.random() * 100000) + 2000 } };
        const result = await postJSON('/products', payload, fallback);
        if (!result.success) {
          alert(result.message || 'Unable to publish product right now.');
          return;
        }
        products = [result.product, ...products];
      }

      resetProductForm();
      rerenderProductList();
    });
  }

  const exportLink = $('#supplierExportAnalytics');
  if (exportLink) exportLink.href = `${API_BASE}/dashboard/supplier/export.csv`;
}

async function initNegotiateOrderPage() {
  const form = $('#negotiationForm');
  if (!form) return;

  const supplierSelect = $('#negSupplier');
  const listTarget = $('#negotiationList');
  const detailTarget = $('#negotiationDetail');
  const orderBody = $('#orderTableBody');
  const buyerInput = $('#negBuyer');
  const createPanel = $('#negCreatePanel');
  const roleBadge = $('#negRoleBadge');
  const roleDescription = $('#negRoleDescription');
  const workflowRail = $('#buyerWorkflowRail');
  const lifecycleBoard = $('#tradeLifecycleBoard');
  const draftBanner = $('#rfqDraftBanner');
  const orderTrackerGrid = $('#orderTrackerGrid');
  const opsOrderTag = $('#opsOrderTag');
  const verificationRecordsTarget = $('#verificationRecords');
  const documentRecordsTarget = $('#documentRecords');
  const escrowMilestonesTarget = $('#escrowMilestones');
  const disputeRecordsTarget = $('#disputeRecords');
  const reviewRecordsTarget = $('#reviewRecords');
  const documentUploadForm = $('#documentUploadForm');
  const disputeCreateForm = $('#disputeCreateForm');
  const reviewCreateForm = $('#reviewCreateForm');
  const aiCounterSuggestionTarget = $('#aiCounterSuggestion');
  const aiDocChecklistTarget = $('#aiDocChecklist');
  const aiRiskFlagsTarget = $('#aiRiskFlags');
  const runAiDealCopilotBtn = $('#runAiDealCopilot');
  if (!supplierSelect || !listTarget || !detailTarget || !orderBody) return;

  const supplierData = await fetchJSON('/suppliers', fallbackSuppliers);
  const suppliers = supplierData.suppliers || supplierData;
  const negotiationData = await fetchJSON('/negotiations', fallbackNegotiations);
  const orderData = await fetchJSON('/orders', fallbackOrders);

  let negotiations = negotiationData.negotiations || negotiationData;
  let orders = (orderData.orders || orderData).map(normalizeOrder);
  let activeId = negotiations[0]?.id || null;
  let opsOrderId = orders[0]?.id || null;
  const aiIntelByNegotiation = {};

  const currentUser = safeJSONParse(localStorage.getItem('currentUser'), null);
  const params = new URLSearchParams(window.location.search);
  const pageRole = params.get('role') || currentUser?.role || 'client';
  const isSupplierMode = pageRole === 'supplier';
  const userIdentity = `${currentUser?.name || ''} ${currentUser?.company || ''}`.toLowerCase().trim();

  if (roleBadge) {
    roleBadge.textContent = isSupplierMode ? 'Supplier Mode' : 'Buyer Mode';
  }
  if (roleDescription) {
    roleDescription.textContent = isSupplierMode
      ? 'Respond to buyer quote requests, send counter-offers, and close negotiations into confirmed orders.'
      : 'Create RFQs, send counter-offers, convert accepted quotes into orders, and track fulfillment through delivery.';
  }
  if (isSupplierMode && createPanel) {
    createPanel.setAttribute('hidden', 'hidden');
  }

  const scopedNegotiations = () => {
    if (!userIdentity) return negotiations;
    if (isSupplierMode) {
      const filtered = negotiations.filter((item) => `${item.supplier}`.toLowerCase().includes(userIdentity));
      return filtered.length ? filtered : negotiations;
    }
    const filtered = negotiations.filter((item) => `${item.buyer}`.toLowerCase().includes(userIdentity));
    return filtered.length ? filtered : negotiations;
  };

  const scopedOrders = () => {
    if (!userIdentity) return orders;
    if (isSupplierMode) {
      const filtered = orders.filter((item) => `${item.supplier}`.toLowerCase().includes(userIdentity));
      return filtered.length ? filtered : orders;
    }
    const filtered = orders.filter((item) => `${item.buyer}`.toLowerCase().includes(userIdentity));
    return filtered.length ? filtered : orders;
  };
  if (buyerInput && currentUser?.name) {
    buyerInput.value = currentUser.name;
  }

  const renderWorkflow = () => {
    renderWorkflowStages(buildWorkflowStages(scopedNegotiations(), scopedOrders()), workflowRail);
    renderLifecycleBoard(
      buildLifecycleBoardStages({
        currentUser,
        suppliers,
        negotiations: scopedNegotiations(),
        orders: scopedOrders()
      }),
      lifecycleBoard
    );
  };

  const renderTradeOpsList = (target, rows, emptyText, formatter) => {
    if (!target) return;
    if (!rows.length) {
      target.innerHTML = `<p class="form-note">${emptyText}</p>`;
      return;
    }
    target.innerHTML = rows.map((row) => `<div class="trade-ops-item">${formatter(row)}</div>`).join('');
  };

  const inferIndustry = (text) => {
    const lower = (text || '').toLowerCase();
    if (lower.includes('textile') || lower.includes('apparel') || lower.includes('garment')) return 'Textiles & Apparel';
    if (lower.includes('pharma') || lower.includes('nutra') || lower.includes('gummy') || lower.includes('supplement')) return 'Pharmaceuticals';
    if (lower.includes('food') || lower.includes('spice') || lower.includes('agri')) return 'Agriculture & Food';
    if (lower.includes('auto') || lower.includes('component')) return 'Auto Components';
    if (lower.includes('decor') || lower.includes('handicraft') || lower.includes('gift')) return 'Handicrafts & Decor';
    return '';
  };

  const buildAiPayloadForNegotiation = (item) => {
    const latestMessage = item?.messages?.[item.messages.length - 1]?.message || '';
    return {
      requirement: `${item?.product || ''} for ${item?.buyer || 'buyer'}`.trim(),
      industry: inferIndustry(item?.product || ''),
      budget: item?.targetPrice || '',
      quantity: item?.quantity || '',
      quotePrice: item?.currentOffer || item?.targetPrice || '',
      incoterm: 'FOB',
      originPort: 'Mumbai',
      destinationPort: 'New York',
      sourceLanguage: 'en',
      targetLanguage: 'hi',
      message: latestMessage
    };
  };

  const renderAiDealCopilot = (intel) => {
    if (!aiCounterSuggestionTarget || !aiDocChecklistTarget || !aiRiskFlagsTarget) return;
    if (!intel) {
      aiCounterSuggestionTarget.innerHTML = '<p class="form-note">Select a negotiation to view AI recommendations.</p>';
      aiDocChecklistTarget.innerHTML = '<p class="form-note">AI will suggest required trade documents.</p>';
      aiRiskFlagsTarget.innerHTML = '<p class="form-note">Risk signals will appear here after AI analysis.</p>';
      return;
    }

    const negotiation = intel.negotiationAssistant || {};
    const suggestedTerms = (negotiation.suggestedTerms || []).map((row) => `<span>${escapeHtml(row)}</span>`).join('');
    aiCounterSuggestionTarget.innerHTML = `
      <div class="trade-ops-item">
        <strong>Suggested counter: ${escapeHtml(negotiation.suggestedCounterPrice || 'N/A')}</strong>
        <span>${escapeHtml(negotiation.suggestedMessage || 'No suggested message available.')}</span>
      </div>
      ${suggestedTerms ? `<div class="trade-ops-item"><strong>Suggested terms</strong>${suggestedTerms}</div>` : ''}
    `;

    renderTradeOpsList(
      aiDocChecklistTarget,
      (intel.tradeDocumentAssistant?.requiredDocuments || []).map((name) => ({ name })),
      'No checklist generated yet.',
      (row) => `<strong>${escapeHtml(row.name)}</strong><span>Recommended by AI for this lane.</span>`
    );

    const riskBand = `${intel.riskScoring?.band || 'Medium'}`.toLowerCase();
    const fraudLevel = `${intel.fraudDetection?.riskLevel || 'Normal'}`.toLowerCase();
    const fraudFlags = intel.fraudDetection?.flags || [];
    aiRiskFlagsTarget.innerHTML = `
      <div class="trade-ops-item">
        <strong>Risk score: ${escapeHtml(String(intel.riskScoring?.score ?? 'N/A'))}</strong>
        <span class="risk-pill ${escapeHtml(riskBand)}">${escapeHtml(intel.riskScoring?.band || 'Unknown')}</span>
      </div>
      <div class="trade-ops-item">
        <strong>Fraud watch</strong>
        <span class="risk-pill ${escapeHtml(fraudLevel)}">${escapeHtml(intel.fraudDetection?.riskLevel || 'Normal')}</span>
      </div>
      ${fraudFlags.map((flag) => `<div class="trade-ops-item"><span>${escapeHtml(flag)}</span></div>`).join('') || '<p class="form-note">No critical fraud flags from current signal set.</p>'}
    `;
  };

  const autofillCounterFormFromIntel = (intel) => {
    if (!intel) return;
    const counterPrice = $('#counterPrice', detailTarget);
    const counterMessage = $('#counterMessage', detailTarget);
    const counterLead = $('#counterLead', detailTarget);
    if (!counterPrice || !counterMessage || !counterLead) return;

    const suggestedPrice = intel.negotiationAssistant?.suggestedCounterPrice || '';
    const suggestedMessage = intel.negotiationAssistant?.suggestedMessage || '';
    const leadHint = intel.supplierRecommendation?.[0]?.leadTime || '';

    if (suggestedPrice) counterPrice.value = suggestedPrice;
    if (suggestedMessage) counterMessage.value = suggestedMessage;
    if (leadHint) counterLead.value = leadHint;
  };

  const runAiCopilotForActiveNegotiation = async (force = false) => {
    const active = scopedNegotiations().find((item) => item.id === activeId);
    if (!active) {
      renderAiDealCopilot(null);
      return;
    }

    if (!force && aiIntelByNegotiation[active.id]) {
      renderAiDealCopilot(aiIntelByNegotiation[active.id]);
      autofillCounterFormFromIntel(aiIntelByNegotiation[active.id]);
      return;
    }

    if (aiCounterSuggestionTarget) {
      aiCounterSuggestionTarget.innerHTML = '<p class="form-note">Running AI analysis for active negotiation...</p>';
    }

    const payload = buildAiPayloadForNegotiation(active);
    const fallback = buildFallbackTradeIntel(payload);
    const intel = await postJSON('/ai/trade-intel', payload, fallback);
    aiIntelByNegotiation[active.id] = intel;
    renderAiDealCopilot(intel);
    autofillCounterFormFromIntel(intel);
  };

  const loadTradeOpsData = async () => {
    if (!opsOrderId) {
      if (opsOrderTag) opsOrderTag.textContent = 'Select an order';
      renderTradeOpsList(verificationRecordsTarget, [], 'No verification records.', () => '');
      renderTradeOpsList(documentRecordsTarget, [], 'No documents uploaded yet.', () => '');
      renderTradeOpsList(escrowMilestonesTarget, [], 'No escrow milestones found.', () => '');
      renderTradeOpsList(disputeRecordsTarget, [], 'No disputes raised.', () => '');
      renderTradeOpsList(reviewRecordsTarget, [], 'No reviews yet.', () => '');
      return;
    }

    const activeOrder = orders.find((item) => item.id === opsOrderId) || scopedOrders()[0];
    const supplier = suppliers.find((item) => item.name === activeOrder?.supplier);
    if (opsOrderTag) opsOrderTag.textContent = `Order #${opsOrderId}`;

    const [verificationData, documentData, escrowData, disputeData, reviewData] = await Promise.all([
      fetchJSON(`/verification-records?supplier_id=${supplier?.id || ''}`, { records: [] }),
      fetchJSON(`/documents?order_id=${opsOrderId}`, { documents: [] }),
      fetchJSON(`/escrow-milestones?order_id=${opsOrderId}`, { milestones: [] }),
      fetchJSON(`/disputes?order_id=${opsOrderId}`, { disputes: [] }),
      fetchJSON(`/reviews?order_id=${opsOrderId}`, { reviews: [] })
    ]);

    const verificationRows = verificationData.records || [];
    const documentRows = documentData.documents || [];
    const escrowRows = escrowData.milestones || [];
    const disputeRows = disputeData.disputes || [];
    const reviewRows = reviewData.reviews || [];

    renderTradeOpsList(
      verificationRecordsTarget,
      verificationRows,
      'No verification records.',
      (row) => `<strong>${escapeHtml(row.supplier || activeOrder?.supplier || 'Supplier')}</strong><span>${escapeHtml(row.tier || 'Verified')} · ${escapeHtml(row.status || 'Pending')} · Next review ${escapeHtml(row.nextReview || 'TBD')}</span>`
    );

    renderTradeOpsList(
      documentRecordsTarget,
      documentRows,
      'No documents uploaded yet.',
      (row) => `<strong>${escapeHtml(row.name || 'Document')}</strong><span>${escapeHtml(row.docType || 'General')} · ${escapeHtml(row.status || 'Pending')} · ${escapeHtml(row.uploadedAt || '')}</span>`
    );

    renderTradeOpsList(
      escrowMilestonesTarget,
      escrowRows,
      'No escrow milestones found.',
      (row) => `<strong>${escapeHtml(row.name || 'Milestone')}</strong><span>${escapeHtml(row.amount || '')} · ${escapeHtml(row.state || 'Pending')} · Trigger: ${escapeHtml(row.trigger || '')}</span>`
    );

    renderTradeOpsList(
      disputeRecordsTarget,
      disputeRows,
      'No disputes raised.',
      (row) => `<strong>${escapeHtml(row.issueType || 'Issue')} · ${escapeHtml(row.status || 'Open')}</strong><span>${escapeHtml(row.summary || '')} ${row.amountAtRisk ? `· At risk ${escapeHtml(row.amountAtRisk)}` : ''}</span>`
    );

    renderTradeOpsList(
      reviewRecordsTarget,
      reviewRows,
      'No reviews yet.',
      (row) => `<strong>${'★'.repeat(Math.max(1, Math.min(5, Number(row.rating) || 0)))} ${escapeHtml(String(row.rating || ''))}</strong><span>${escapeHtml(row.comment || '')} · ${escapeHtml(row.createdAt || '')}</span>`
    );
  };

  const renderDraftBanner = () => {
    if (!draftBanner) return;
    const draft = getSavedMarketplaceDraft() || getSavedRfqDraft();
    if (!draft || isSupplierMode) {
      draftBanner.innerHTML = '';
      return;
    }

    const sourceLabel = draft.source === 'marketplace' ? 'Supplier marketplace' : 'HUHU AI';

    draftBanner.innerHTML = `
      <div class="draft-banner">
        <div>
          <h4>RFQ draft from ${escapeHtml(sourceLabel)}</h4>
          <p>${escapeHtml(draft.product || 'Sourcing requirement')} · Shortlist: ${escapeHtml((draft.supplierNames || []).join(', ') || 'Recommended suppliers loaded')}</p>
        </div>
        <button type="button" class="btn btn-outline" id="clearRfqDraftBtn">Clear Draft</button>
      </div>
    `;

    $('#clearRfqDraftBtn', draftBanner)?.addEventListener('click', () => {
      localStorage.removeItem('huhuRfqDraftV1');
      localStorage.removeItem('priyaRfqDraftV1');
      localStorage.removeItem('marketplaceRfqDraftV1');
      draftBanner.innerHTML = '';
      renderWorkflow();
    });
  };

  const applyDraftToForm = () => {
    const draft = getSavedMarketplaceDraft() || getSavedRfqDraft();
    if (!draft || isSupplierMode) return;

    const productInput = $('#negProduct');
    const quantityInput = $('#negQuantity');
    const priceInput = $('#negPrice');
    const notesInput = $('#negNotes');

    if (productInput && draft.product) productInput.value = draft.product;
    if (quantityInput && draft.quantity) quantityInput.value = draft.quantity;
    if (priceInput && draft.targetPrice) priceInput.value = draft.targetPrice;
    if (notesInput && draft.notes) notesInput.value = draft.notes;
    if (draft.supplierIds?.length) supplierSelect.value = String(draft.supplierIds[0]);
  };

  supplierSelect.innerHTML = '<option value="">Select supplier</option>' + suppliers.map((supplier) => (
    `<option value="${supplier.id}">${supplier.name} (${supplier.country || 'India'})</option>`
  )).join('');

  const preselectedSupplierId = params.get('supplierId');
  if (preselectedSupplierId && supplierSelect.querySelector(`option[value="${preselectedSupplierId}"]`)) {
    supplierSelect.value = preselectedSupplierId;
  }

  applyDraftToForm();
  renderDraftBanner();

  const renderOrders = () => {
    const visibleOrders = scopedOrders().map(normalizeOrder);
    if (!visibleOrders.length) {
      orderBody.innerHTML = '<tr><td colspan="6">No orders yet. Accept a negotiation to place an order.</td></tr>';
      renderOrderTracker([], orderTrackerGrid);
      opsOrderId = null;
      loadTradeOpsData();
      return;
    }

    opsOrderId = visibleOrders[0]?.id || null;

    orderBody.innerHTML = visibleOrders.map((order) => `
      <tr>
        <td>#${order.id}</td>
        <td>${order.supplier}</td>
        <td>${order.buyer}</td>
        <td>${order.product}</td>
        <td>${order.value}</td>
        <td><span class="status ${statusClass(order.status)}">${order.status}</span></td>
      </tr>
    `).join('');
    renderOrderTracker(visibleOrders, orderTrackerGrid, {
      showActions: !isSupplierMode,
      onSetStage: async (orderId, stage) => {
        const currentOrder = orders.find((item) => item.id === orderId);
        const fallback = { success: true, order: normalizeOrder({ ...currentOrder, stage, status: stage, milestones: buildOrderMilestones(stage) }) };
        const result = await postJSON(`/orders/${orderId}/update`, { action: 'set_stage', stage, actor: currentUser?.name || 'Buyer', actorEmail: currentUser?.email || '' }, fallback);
        if (!result.success) {
          alert(result.message || 'Unable to set lifecycle stage right now.');
          return;
        }
        orders = orders.map((item) => (item.id === orderId ? normalizeOrder(result.order) : item));
        renderOrders();
        renderWorkflow();
      },
      onAdvance: async (orderId) => {
        const currentOrder = orders.find((item) => item.id === orderId);
        const currentStages = ['Sample', 'PO', 'Escrow Payment', 'Production', 'Inspection', 'Shipping', 'Customs', 'Delivery', 'Completion', 'Reorder'];
        const currentIndex = currentStages.indexOf(normalizeOrderStage(currentOrder?.stage || currentOrder?.status || 'Sample'));
        const nextStage = currentStages[Math.min(currentIndex + 1, currentStages.length - 1)];
        const fallback = { success: true, order: normalizeOrder({ ...currentOrder, stage: nextStage, status: nextStage, milestones: buildOrderMilestones(nextStage) }) };
        const result = await postJSON(`/orders/${orderId}/update`, { action: 'advance', actor: currentUser?.name || 'Buyer', actorEmail: currentUser?.email || '' }, fallback);
        if (!result.success) {
          alert(result.message || 'Unable to update order right now.');
          return;
        }
        orders = orders.map((item) => (item.id === orderId ? normalizeOrder(result.order) : item));
        renderOrders();
        renderWorkflow();
      },
      onDeliver: async (orderId) => {
        const currentOrder = orders.find((item) => item.id === orderId);
        const fallback = { success: true, order: normalizeOrder({ ...currentOrder, stage: 'Delivery', status: 'Delivery', paymentStatus: 'Balance Pending', lastUpdate: 'Buyer confirmed shipment receipt and delivery handoff.', milestones: buildOrderMilestones('Delivery') }) };
        const result = await postJSON(`/orders/${orderId}/update`, { action: 'deliver', actor: currentUser?.name || 'Buyer', actorEmail: currentUser?.email || '' }, fallback);
        if (!result.success) {
          alert(result.message || 'Unable to mark delivery right now.');
          return;
        }
        orders = orders.map((item) => (item.id === orderId ? normalizeOrder(result.order) : item));
        renderOrders();
        renderWorkflow();
      },
      onReorder: async (orderId) => {
        const fallback = {
          success: true,
          negotiation: {
            id: Math.floor(Math.random() * 1000) + 500,
            supplierId: 0,
            supplier: orders.find((item) => item.id === orderId)?.supplier || 'Supplier',
            buyer: orders.find((item) => item.id === orderId)?.buyer || 'Buyer',
            product: orders.find((item) => item.id === orderId)?.product || 'Reorder item',
            quantity: 'TBD',
            targetPrice: orders.find((item) => item.id === orderId)?.value || '',
            status: 'Pending',
            currentOffer: orders.find((item) => item.id === orderId)?.value || '',
            leadTime: 'TBD',
            messages: [{ sender: currentUser?.name || 'Buyer', message: 'Reorder initiated from completed lane. Please confirm updated quote and lead time.', time: 'Now' }]
          }
        };
        const result = await postJSON(`/orders/${orderId}/update`, { action: 'reorder', actor: currentUser?.name || 'Buyer', actorEmail: currentUser?.email || '' }, fallback);
        if (!result.success) {
          alert(result.message || 'Unable to create reorder lane right now.');
          return;
        }
        negotiations = [result.negotiation, ...negotiations];
        activeId = result.negotiation.id;
        renderList();
        renderDetail();
        renderWorkflow();
      }
    });

    loadTradeOpsData();
  };

  const renderList = () => {
    const visibleNegotiations = scopedNegotiations();
    if (!visibleNegotiations.length) {
      listTarget.innerHTML = '<p class="form-note">No negotiations yet. Start one from the form.</p>';
      return;
    }

    if (!visibleNegotiations.some((item) => item.id === activeId)) {
      activeId = visibleNegotiations[0]?.id || null;
    }

    listTarget.innerHTML = visibleNegotiations.map((item) => `
      <article class="neg-item ${item.id === activeId ? 'active' : ''}" data-id="${item.id}">
        <h4>${item.product}</h4>
        <p>${item.buyer} <i class="fas fa-arrow-right" style="margin:0 6px;"></i> ${item.supplier}</p>
        <div class="neg-meta-row">
          <span class="neg-status-pill">${item.status}</span>
          <span class="badge">Offer: ${item.currentOffer || item.targetPrice}</span>
          <span class="badge">${item.quantity}</span>
        </div>
      </article>
    `).join('');
  };

  const renderDetail = () => {
    const active = scopedNegotiations().find((item) => item.id === activeId);
    if (!active) {
      detailTarget.innerHTML = '<h3>Negotiation details</h3><p class="form-note">Choose a negotiation from the list to continue.</p>';
      return;
    }

    detailTarget.innerHTML = `
      <div class="directory-top">
        <div>
          <h3>${active.product}</h3>
          <p class="form-note">${active.buyer} <i class="fas fa-arrow-right" style="margin:0 6px;"></i> ${active.supplier}</p>
        </div>
        <div class="neg-meta-row">
          <span class="neg-status-pill">${active.status}</span>
          <span class="badge">Target: ${active.targetPrice}</span>
          <span class="badge">Current: ${active.currentOffer || active.targetPrice}</span>
          <span class="badge">Lead time: ${active.leadTime || 'TBD'}</span>
        </div>
      </div>
      <div class="neg-msg-list">
        ${active.messages.map((msg) => `
          <div class="neg-msg">
            <strong>${msg.sender}</strong>
            <div>${msg.message}</div>
            <span>${msg.time || 'Now'}</span>
          </div>
        `).join('')}
      </div>
      <form id="counterOfferForm" class="neg-compose">
        <div class="split-row">
          <div>
            <label class="form-label" for="counterSender">I am</label>
            <select id="counterSender" name="sender" class="select" ${isSupplierMode ? 'disabled' : ''}>
              <option value="Buyer" ${!isSupplierMode ? 'selected' : ''}>Buyer</option>
              <option value="Supplier" ${isSupplierMode ? 'selected' : ''}>Supplier</option>
            </select>
          </div>
          <div>
            <label class="form-label" for="counterPrice">Counter price (optional)</label>
            <input id="counterPrice" name="price" class="input" type="text" placeholder="$0.20/unit" />
          </div>
        </div>
        <div class="split-row">
          <div>
            <label class="form-label" for="counterLead">Lead time (optional)</label>
            <input id="counterLead" name="leadTime" class="input" type="text" placeholder="20 days" />
          </div>
          <div>
            <label class="form-label" for="counterMessage">Message</label>
            <input id="counterMessage" name="message" class="input" type="text" placeholder="Can we lock this with revised payment terms?" required />
          </div>
        </div>
        <div class="neg-actions">
          <button type="submit" class="btn btn-primary">Send Counter Offer</button>
          ${!isSupplierMode ? `<button type="button" id="acceptNegotiationBtn" class="btn btn-outline" ${active.status === 'Accepted' ? 'disabled' : ''}>Accept & Place Order</button>` : ''}
        </div>
      </form>
    `;

    const counterForm = $('#counterOfferForm', detailTarget);
    const acceptBtn = $('#acceptNegotiationBtn', detailTarget);

    if (counterForm) {
      counterForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        const formData = new FormData(counterForm);
        const payload = {
          sender: isSupplierMode ? 'Supplier' : (formData.get('sender')?.toString() || 'Buyer'),
          message: formData.get('message')?.toString() || '',
          price: formData.get('price')?.toString() || '',
          leadTime: formData.get('leadTime')?.toString() || ''
        };
        if (!payload.message.trim()) return;

        const current = negotiations.find((item) => item.id === activeId);
        const fallback = {
          success: true,
          negotiation: {
            ...current,
            status: 'Negotiating',
            currentOffer: payload.price || current.currentOffer,
            leadTime: payload.leadTime || current.leadTime,
            messages: [...current.messages, { sender: payload.sender, message: payload.message, time: 'Now' }]
          }
        };
        const result = await postJSON(`/negotiations/${activeId}/message`, payload, fallback);
        if (!result.success) {
          alert(result.message || 'Unable to send message right now.');
          return;
        }
        delete aiIntelByNegotiation[activeId];
        negotiations = negotiations.map((item) => (item.id === activeId ? result.negotiation : item));
        renderList();
        renderDetail();
        renderWorkflow();
      });
    }

    if (acceptBtn) {
      acceptBtn.addEventListener('click', async () => {
        const user = safeJSONParse(localStorage.getItem('currentUser'), null);
        const acceptedBy = user?.name || 'Buyer';
        const current = negotiations.find((item) => item.id === activeId);
        const fallback = {
          success: true,
          negotiation: { ...current, status: 'Accepted' },
          order: {
            id: Math.floor(Math.random() * 1000) + 200,
            negotiationId: current.id,
            supplier: current.supplier,
            buyer: current.buyer,
            product: current.product,
            value: current.currentOffer || current.targetPrice,
            status: 'Sample',
            stage: 'Sample',
            supplierCountry: suppliers.find((item) => item.id === current.supplierId)?.country || 'India',
            buyerCountry: currentUser?.country || 'United States',
            incoterm: 'FOB Origin',
            paymentStatus: 'Escrow Pending',
            eta: '2026-06-01',
            route: `${suppliers.find((item) => item.id === current.supplierId)?.city || 'Origin'} -> Buyer DC`,
            lastUpdate: 'Accepted negotiation moved into sample qualification before PO release.',
            milestones: buildOrderMilestones('Sample')
          }
        };
        const result = await postJSON(`/negotiations/${activeId}/accept`, { acceptedBy, ownerEmail: user?.email || '' }, fallback);
        if (!result.success) {
          alert(result.message || 'Unable to place order right now.');
          return;
        }
        negotiations = negotiations.map((item) => (item.id === activeId ? result.negotiation : item));
        orders = [normalizeOrder(result.order), ...orders];
        renderList();
        renderDetail();
        renderOrders();
        renderWorkflow();
      });
    }
  };

  renderList();
  renderDetail();
  renderOrders();
  renderWorkflow();
  runAiCopilotForActiveNegotiation();

  if (runAiDealCopilotBtn) {
    runAiDealCopilotBtn.addEventListener('click', () => {
      runAiCopilotForActiveNegotiation(true);
    });
  }

  if (documentUploadForm) {
    documentUploadForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (!opsOrderId) return;
      const name = $('#documentName')?.value?.trim() || '';
      const docType = $('#documentType')?.value || 'Invoice';
      if (!name) return;
      const payload = {
        orderId: opsOrderId,
        name,
        docType,
        uploadedBy: currentUser?.name || (isSupplierMode ? 'Supplier' : 'Buyer'),
        status: 'Pending Review'
      };
      const fallback = { success: true, document: { ...payload, id: Date.now(), uploadedAt: 'Now' } };
      const result = await postJSON('/documents', payload, fallback);
      if (!result.success) {
        alert(result.message || 'Unable to add document right now.');
        return;
      }
      documentUploadForm.reset();
      loadTradeOpsData();
    });
  }

  if (disputeCreateForm) {
    disputeCreateForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (!opsOrderId) return;
      const issueType = $('#disputeType')?.value || 'Quality';
      const summary = $('#disputeSummary')?.value?.trim() || '';
      if (!summary) return;
      const payload = {
        orderId: opsOrderId,
        raisedBy: currentUser?.name || 'Buyer',
        issueType,
        summary,
        amountAtRisk: ''
      };
      const fallback = { success: true, dispute: { ...payload, id: Date.now(), status: 'Open', createdAt: 'Now' } };
      const result = await postJSON('/disputes', payload, fallback);
      if (!result.success) {
        alert(result.message || 'Unable to raise dispute right now.');
        return;
      }
      disputeCreateForm.reset();
      loadTradeOpsData();
    });
  }

  if (reviewCreateForm) {
    reviewCreateForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (!opsOrderId) return;
      const rating = Number($('#reviewRating')?.value || 5);
      const comment = $('#reviewComment')?.value?.trim() || '';
      const payload = {
        orderId: opsOrderId,
        reviewer: currentUser?.name || 'Buyer',
        rating,
        comment
      };
      const fallback = { success: true, review: { ...payload, id: Date.now(), createdAt: 'Now' } };
      const result = await postJSON('/reviews', payload, fallback);
      if (!result.success) {
        alert(result.message || 'Unable to publish review right now.');
        return;
      }
      reviewCreateForm.reset();
      loadTradeOpsData();
    });
  }

  listTarget.addEventListener('click', (event) => {
    const card = event.target.closest('.neg-item');
    if (!card) return;
    activeId = Number(card.dataset.id);
    renderList();
    renderDetail();
    runAiCopilotForActiveNegotiation();
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (isSupplierMode) return;
    const formData = new FormData(form);
    const payload = {
      buyer: formData.get('buyer')?.toString() || '',
      supplierId: Number(formData.get('supplierId')),
      product: formData.get('product')?.toString() || '',
      quantity: formData.get('quantity')?.toString() || '',
      targetPrice: formData.get('targetPrice')?.toString() || '',
      notes: formData.get('notes')?.toString() || '',
      ownerEmail: currentUser?.email || ''
    };

    const supplier = suppliers.find((item) => item.id === payload.supplierId);
    const fallback = {
      success: true,
      negotiation: {
        id: Math.floor(Math.random() * 1000) + 100,
        supplierId: payload.supplierId,
        supplier: supplier?.name || 'Supplier',
        buyer: payload.buyer || 'Buyer',
        product: payload.product,
        quantity: payload.quantity,
        targetPrice: payload.targetPrice,
        status: 'Pending',
        currentOffer: payload.targetPrice,
        leadTime: supplier?.leadTime || 'TBD',
        messages: [{ sender: 'Buyer', message: payload.notes || `Requesting quote for ${payload.product}.`, time: 'Now' }]
      }
    };

    const result = await postJSON('/negotiations', payload, fallback);
    if (!result.success) {
      alert(result.message || 'Unable to create negotiation right now.');
      return;
    }

    negotiations = [result.negotiation, ...negotiations];
    activeId = result.negotiation.id;
    delete aiIntelByNegotiation[activeId];
    localStorage.removeItem('huhuRfqDraftV1');
    localStorage.removeItem('priyaRfqDraftV1');
    localStorage.removeItem('marketplaceRfqDraftV1');
    form.reset();
    if (buyerInput && currentUser?.name) {
      buyerInput.value = currentUser.name;
    }
    renderDraftBanner();
    renderList();
    renderDetail();
    renderOrders();
    renderWorkflow();
    runAiCopilotForActiveNegotiation(true);
  });
}

function buildFallbackAgentReply(prompt) {
  const lower = prompt.toLowerCase();
  const industryMap = [
    ['textile', 'Textiles & Apparel'],
    ['apparel', 'Textiles & Apparel'],
    ['pharma', 'Pharmaceuticals'],
    ['nutra', 'Pharmaceuticals'],
    ['food', 'Agriculture & Food'],
    ['spice', 'Agriculture & Food'],
    ['auto', 'Auto Components'],
    ['component', 'Auto Components'],
    ['decor', 'Handicrafts & Decor'],
    ['gift', 'Handicrafts & Decor'],
    ['jewel', 'Jewellery & Gems']
  ];

  const matchedIndustry = industryMap.find(([key]) => lower.includes(key))?.[1];
  const relevantSuppliers = matchedIndustry
    ? fallbackSuppliers.filter((item) => item.industry === matchedIndustry)
    : fallbackSuppliers.slice(0, 3);
  const supplierMatches = relevantSuppliers.slice(0, 3);
  const quantityMatch = prompt.match(/\b\d[\d,\s]*(?:units|pcs|pieces|kg|mt|tons?)\b/i);
  const budgetMatch = prompt.match(/\$[\d,.]+(?:\/[a-z]+)?/i);

  const recommendations = supplierMatches.map((supplier, index) => `${index + 1}. ${supplier.name} in ${supplier.city} for ${supplier.specialties[0].toLowerCase()}`).join('\n');

  return {
    summary: matchedIndustry
      ? `I identified ${relevantSuppliers.length} strong ${matchedIndustry} suppliers based on your brief.`
      : 'I found a cross-industry shortlist to help you start supplier discovery.',
    recommendations,
    nextSteps: 'Next steps: request samples, validate certifications, launch an RFQ, align commercial terms, and track milestones through fulfillment.',
    supplierMatches,
    rfqDraft: {
      product: prompt.split(',')[0].slice(0, 80),
      quantity: quantityMatch?.[0] || '',
      targetPrice: budgetMatch?.[0] || '',
      notes: prompt,
      industry: matchedIndustry || '',
      supplierIds: supplierMatches.map((supplier) => supplier.id),
      supplierNames: supplierMatches.map((supplier) => supplier.name)
    }
  };
}

function buildFallbackTradeIntel(payload) {
  const fallback = buildFallbackAgentReply(`${payload.requirement || ''} ${payload.industry || ''}`.trim());
  return {
    aiProductMatching: (fallback.supplierMatches || []).map((item) => ({
      productId: item.id,
      name: `${item.industry} Product Match`,
      category: item.industry,
      supplier: item.name,
      price: payload.quotePrice || payload.budget || 'Benchmark pending'
    })),
    supplierRecommendation: (fallback.supplierMatches || []).map((item) => ({
      supplierId: item.id,
      name: item.name,
      industry: item.industry,
      rating: 4.7,
      verified: true,
      leadTime: 'TBD'
    })),
    rfqAutoGeneration: {
      title: payload.requirement || 'Generated RFQ',
      industry: payload.industry,
      quantity: payload.quantity,
      targetPrice: payload.quotePrice || payload.budget || 'TBD',
      supplierShortlist: (fallback.supplierMatches || []).map((item) => item.name),
      requirements: ['Share compliance documents', 'Confirm lead time', 'Provide commercial terms']
    },
    quoteAnalysis: {
      submittedUnitPrice: payload.quotePrice || 'N/A',
      categoryBenchmarkUnitPrice: 'N/A',
      variancePercent: 'N/A',
      position: 'insufficient data',
      insight: 'Provide a quote value to benchmark supplier pricing.'
    },
    landedCostEstimator: {
      productValue: 'N/A',
      freight: 'N/A',
      insurance: 'N/A',
      duty: 'N/A',
      totalLandedCost: 'N/A',
      route: 'India -> US',
      incoterm: payload.incoterm || 'FOB'
    },
    hsCodeSuggestion: {
      code: 'TBD',
      description: 'Provide product details for precise HS mapping.',
      confidence: 0.5
    },
    tradeDocumentAssistant: {
      requiredDocuments: ['Commercial Invoice', 'Packing List', 'Bill of Lading / AWB', 'Certificate of Origin'],
      missingChecklist: ['Buyer declaration'],
      advice: 'Upload complete trade documents before customs filing.'
    },
    riskScoring: {
      score: 45,
      band: 'Medium',
      drivers: ['Missing quote benchmark', 'Limited supplier profile data']
    },
    chatTranslation: {
      sourceLanguage: 'en',
      targetLanguage: payload.targetLanguage || 'hi',
      original: payload.message || '',
      translated: payload.message || ''
    },
    negotiationAssistant: {
      suggestedCounterPrice: payload.quotePrice || payload.budget || 'N/A',
      suggestedTerms: ['Use milestone escrow', 'Add QA hold point', 'Define late delivery penalty'],
      suggestedMessage: 'Please align pricing and share compliance documents before confirmation.'
    },
    fraudDetection: {
      riskLevel: 'Normal',
      flags: [],
      recommendation: 'Keep negotiations and payments on-platform.'
    }
  };
}

async function initAgentPage() {
  const chatWindow = $('#chatWindow');
  const form = $('#agentForm');
  if (!chatWindow || !form) return;

  const input = $('#agentPrompt');
  const industry = $('#agentIndustry');
  const budget = $('#agentBudget');
  const engine = $('#agentEngine');
  const runtimeBadge = $('#agentRuntimeBadge');
  const clearChatBtn = $('#clearChatBtn');
  const submitBtn = $('button[type="submit"]', form);
  const historyKey = 'huhuChatHistoryV1';
  const legacyHistoryKey = 'priyaChatHistoryV1';

  const initialAssistantMessage = 'I can help you source products or services from India and the United States. Share the category, order volume, quality standards, and any certifications you need.';

  // escapeHtml is available globally

  const readHistory = () => {
    const data = safeJSONParse(localStorage.getItem(historyKey), null)
      || safeJSONParse(localStorage.getItem(legacyHistoryKey), []);
    if (!Array.isArray(data)) return [];
    return data.filter((item) => item && (item.sender === 'assistant' || item.sender === 'user') && typeof item.text === 'string');
  };

  const writeHistory = (messages) => {
    localStorage.setItem(historyKey, JSON.stringify(messages));
  };

  const appendMessage = (sender, text, options = {}) => {
    const { persist = true, followups = [], showCopy = sender === 'assistant', rfqDraft = null } = options;
    const div = document.createElement('div');
    div.className = `message ${sender}`;
    const safeText = escapeHtml(text).replace(/\n/g, '<br />');
    const copyAction = showCopy
      ? '<button type="button" class="message-action-btn copy-response"><i class="fas fa-copy"></i> Copy</button>'
      : '';
    const rfqAction = rfqDraft
      ? '<button type="button" class="message-action-btn create-rfq-draft"><i class="fas fa-file-circle-plus"></i> Create RFQ Draft</button>'
      : '';
    const followupRow = followups.length
      ? `<div class="followup-row">${followups.map((item) => `<button type="button" class="followup-pill" data-followup="${escapeHtml(item)}">${escapeHtml(item)}</button>`).join('')}</div>`
      : '';

    div.innerHTML = `
      <div class="message-avatar">${sender === 'user' ? '<i class="fas fa-user"></i>' : '<i class="fas fa-robot"></i>'}</div>
      <div class="message-content">
        <div class="message-bubble">${safeText}</div>
        ${(copyAction || rfqAction || followupRow) ? `<div class="message-actions">${copyAction}${rfqAction}${followupRow}</div>` : ''}
      </div>
    `;
    chatWindow.appendChild(div);
    chatWindow.scrollTop = chatWindow.scrollHeight;

    if (persist) {
      const history = readHistory();
      history.push({ sender, text });
      writeHistory(history);
    }

    const copyBtn = $('.copy-response', div);
    if (copyBtn) {
      copyBtn.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(text);
          copyBtn.innerHTML = '<i class="fas fa-check"></i> Copied';
          window.setTimeout(() => {
            copyBtn.innerHTML = '<i class="fas fa-copy"></i> Copy';
          }, 1400);
        } catch {
          copyBtn.innerHTML = '<i class="fas fa-circle-exclamation"></i> Retry';
        }
      });
    }

    const rfqBtn = $('.create-rfq-draft', div);
    if (rfqBtn && rfqDraft) {
      rfqBtn.addEventListener('click', () => {
        saveRfqDraft(rfqDraft);
        window.location.href = 'negotiate-order.html?role=client&source=huhu-ai';
      });
    }

    $all('[data-followup]', div).forEach((button) => {
      button.addEventListener('click', () => {
        if (!input) return;
        input.value = button.dataset.followup || '';
        input.focus();
      });
    });
  };

  const showTyping = () => {
    const div = document.createElement('div');
    div.className = 'message assistant typing';
    div.id = 'agentTyping';
    div.innerHTML = `
      <div class="message-avatar"><i class="fas fa-robot"></i></div>
      <div class="message-bubble">
        HUHU AI is thinking
        <span class="typing-dots"><span></span><span></span><span></span></span>
      </div>
    `;
    chatWindow.appendChild(div);
    chatWindow.scrollTop = chatWindow.scrollHeight;
  };

  const hideTyping = () => {
    $('#agentTyping')?.remove();
  };

  const formatAssistantMessage = (result) => {
    const parsed = result.parsedBrief || {};
    const comparisonRows = Array.isArray(result.supplierComparison) ? result.supplierComparison : [];
    const workflowRows = Array.isArray(result.workflow) ? result.workflow : [];
    const reasoning = result.reasoning || {};
    const runtime = result.runtime || {};
    const engineLabel = result.engine
      ? String(result.engine)
      : (runtime.langgraph ? 'langgraph' : 'match');

    const derivedRecommendations = comparisonRows.length
      ? comparisonRows.slice(0, 3).map((row, index) => `${index + 1}. ${row.supplier || 'Supplier'} (${row.location || 'Location TBD'})`).join('\n')
      : 'No matches available yet.';

    const nextSteps = result.nextSteps
      || (Array.isArray(reasoning.nextActions) && reasoning.nextActions.length ? reasoning.nextActions.join(' ') : 'Share more detail to generate next actions.');

    const parsedBlock = parsed.product
      ? `Parsed Brief:\n- Product: ${parsed.product}\n- Quantity: ${parsed.quantity ? `${parsed.quantity} ${parsed.quantityUnit || 'units'}` : 'Not specified'}\n- Budget: ${parsed.budgetPerUnit ? `$${Number(parsed.budgetPerUnit).toFixed(2)}/unit` : 'Not specified'}\n- Compare intent: ${parsed.compareRequested ? 'Yes' : 'No'}`
      : null;

    const comparisonBlock = comparisonRows.length
      ? [
        'Supplier Comparison:',
        ...comparisonRows.map((row, index) => (
          `${index + 1}. ${row.supplier} (${row.location || 'Location TBD'}) | Fit ${row.fitScore ?? '-'} | Lead ${row.leadTime || 'TBD'} | Unit ${row.estimatedUnitPrice || 'N/A'} | Total ${row.estimatedTotal || 'N/A'} | Certs: ${(row.certifications || []).join(', ') || 'Pending'}`
        ))
      ].join('\n')
      : null;

    const workflowBlock = workflowRows.length
      ? [
        'Agentic Workflow:',
        ...workflowRows.map((row, index) => `${index + 1}. ${row.stage} [${row.status}]${row.details ? ` - ${row.details}` : ''}`)
      ].join('\n')
      : null;

    const engineBlock = `Engine: ${engineLabel}${runtime.langgraph === false ? ' (fallback mode)' : ''}`;

    const lines = [
      engineBlock,
      `Summary:\n${result.summary || 'I reviewed your request and prepared supplier guidance.'}`,
      parsedBlock,
      `Recommended Matches:\n${result.recommendations || derivedRecommendations}`,
      comparisonBlock,
      workflowBlock,
      `Next Steps:\n${nextSteps}`
    ].filter(Boolean);
    return lines.join('\n\n');
  };

  const buildFollowups = (prompt, selectedIndustry) => {
    const industryHint = selectedIndustry || 'your category';
    return [
      `Compare US vs India suppliers for ${industryHint}`,
      'Create a supplier outreach email template',
      `Build a sample and audit checklist for: ${prompt.slice(0, 40)}${prompt.length > 40 ? '...' : ''}`
    ];
  };

  const resetToWelcome = () => {
    chatWindow.innerHTML = '';
    appendMessage('assistant', initialAssistantMessage, { persist: false, showCopy: false });
    writeHistory([{ sender: 'assistant', text: initialAssistantMessage }]);
  };

  const hydrateFromHistory = () => {
    const history = readHistory();
    if (!history.length) {
      resetToWelcome();
      return;
    }

    chatWindow.innerHTML = '';
    history.forEach((item) => {
      appendMessage(item.sender, item.text, { persist: false, showCopy: item.sender === 'assistant' });
    });
  };

  if (clearChatBtn) {
    clearChatBtn.addEventListener('click', () => {
      resetToWelcome();
      if (input) input.focus();
    });
  }

  hydrateFromHistory();

  $all('[data-prompt]').forEach((button) => {
    button.addEventListener('click', () => {
      if (!input) return;
      input.value = button.dataset.prompt;
      input.focus();
    });
  });

  if (input) {
    input.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        form.requestSubmit();
      }
    });
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const prompt = input?.value.trim();
    if (!prompt) return;

    if (submitBtn) {
      submitBtn.setAttribute('disabled', 'disabled');
      submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Thinking...';
    }
    if (runtimeBadge) {
      runtimeBadge.textContent = 'Processing...';
    }

    appendMessage('user', prompt);
    input.value = '';
    showTyping();

    const fallback = buildFallbackAgentReply(`${prompt} ${industry?.value || ''}`);
    const selectedEngine = engine?.value || 'match';
    const endpoint = selectedEngine === 'langgraph' ? '/ai/agent-graph' : '/ai/match';
    const result = await postJSON(endpoint, {
      requirement: prompt,
      industry: industry?.value || '',
      budget: budget?.value || ''
    }, fallback);

    if (runtimeBadge) {
      const runtime = result.runtime || {};
      const mode = runtime.langgraph ? 'LangGraph' : (selectedEngine === 'langgraph' ? 'Fallback' : 'Match');
      runtimeBadge.textContent = `Runtime: ${mode}`;
    }

    // Keep the AI Suite form in sync so users can run deeper analysis in one click.
    const parsed = result.parsedBrief || {};
    const aiRequirement = $('#aiSuiteRequirement');
    const aiIndustry = $('#aiSuiteIndustry');
    const aiQuantity = $('#aiSuiteQuantity');
    const aiQuote = $('#aiSuiteQuotePrice');
    if (aiRequirement) aiRequirement.value = parsed.product || prompt;
    if (aiIndustry && industry?.value) aiIndustry.value = industry.value;
    if (aiQuantity && parsed.quantity) aiQuantity.value = `${parsed.quantity} ${parsed.quantityUnit || 'units'}`;
    if (aiQuote && parsed.budgetPerUnit) aiQuote.value = `$${Number(parsed.budgetPerUnit).toFixed(2)}/unit`;

    hideTyping();
    const message = formatAssistantMessage(result);
    appendMessage('assistant', message, {
      followups: buildFollowups(prompt, industry?.value || ''),
      showCopy: true,
      rfqDraft: result.rfqDraft || fallback.rfqDraft
    });

    if (submitBtn) {
      submitBtn.removeAttribute('disabled');
      submitBtn.innerHTML = '<i class="fas fa-paper-plane"></i> Ask HUHU AI';
    }
  });
}

async function initAiTradeSuite() {
  const form = $('#aiTradeSuiteForm');
  if (!form) return;

  const runBtn = $('#aiSuiteRunBtn');
  const suitePanel = form.closest('.panel-card');
  const shortlistCart = $('#aiShortlistCart');
  const suiteEngineHealth = $('#aiSuiteEngineHealth');
  const suiteState = {
    result: null,
    payload: null,
    shortlist: []
  };

  const setSuiteEngineHealth = (label, level) => {
    if (!suiteEngineHealth) return;
    suiteEngineHealth.textContent = label;
    suiteEngineHealth.classList.remove('ok', 'warn', 'error');
    if (level) suiteEngineHealth.classList.add(level);
  };

  const formatProbeTime = (date) => {
    const now = date instanceof Date ? date : new Date();
    return now.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const probeSuiteEngineHealth = async () => {
    setSuiteEngineHealth('Engine health: checking...', null);
    const probe = await postJSON('/ai/agent-graph', {
      requirement: 'cotton tees 100 units compare suppliers',
      industry: 'Textiles & Apparel',
      budget: ''
    }, { success: false });
    const checkedAt = formatProbeTime(new Date());

    if (!probe || probe.success === false) {
      setSuiteEngineHealth(`Engine health: unavailable · checked ${checkedAt}`, 'error');
      return;
    }

    const runtime = probe.runtime || {};
    if (runtime.langgraph) {
      setSuiteEngineHealth(`Engine health: LangGraph online · checked ${checkedAt}`, 'ok');
      return;
    }

    setSuiteEngineHealth(`Engine health: fallback mode · checked ${checkedAt}`, 'warn');
  };

  const outputMap = {
    aiProductMatching: $('#aiSuiteProductMatching'),
    supplierRecommendation: $('#aiSuiteSupplierRecommendation'),
    rfqAutoGeneration: $('#aiSuiteRfqGeneration'),
    quoteAnalysis: $('#aiSuiteQuoteAnalysis'),
    landedCostEstimator: $('#aiSuiteLandedCost'),
    hsCodeSuggestion: $('#aiSuiteHsCode'),
    tradeDocumentAssistant: $('#aiSuiteTradeDocs'),
    riskScoring: $('#aiSuiteRiskScoring'),
    chatTranslation: $('#aiSuiteTranslation'),
    negotiationAssistant: $('#aiSuiteNegotiation'),
    fraudDetection: $('#aiSuiteFraud')
  };

  const printValue = (target, value) => {
    if (!target) return;
    target.textContent = typeof value === 'string' ? value : JSON.stringify(value, null, 2);
  };

  const normalizeBandClass = (value) => String(value || '').toLowerCase().replace(/\s+/g, ' ').trim();

  const isSelectedSupplier = (supplierId) => suiteState.shortlist.some((item) => Number(item.supplierId) === Number(supplierId));

  const parseQuantityValue = (quantityText) => {
    const match = String(quantityText || '').match(/(\d[\d,]*)/);
    return match ? Number(match[1].replace(/,/g, '')) : 0;
  };

  const parseQuantityUnit = (quantityText) => {
    const match = String(quantityText || '').match(/\d[\d,]*\s*([a-zA-Z]+)/);
    return match?.[1] || 'units';
  };

  const getAllocationTotal = () => suiteState.shortlist.reduce((sum, item) => sum + (Number(item.allocationPct) || 0), 0);

  const rebalanceAllocations = () => {
    if (!suiteState.shortlist.length) return;
    const base = Math.floor(100 / suiteState.shortlist.length);
    let remainder = 100 - base * suiteState.shortlist.length;
    suiteState.shortlist = suiteState.shortlist.map((item) => {
      const extra = remainder > 0 ? 1 : 0;
      remainder -= extra;
      return { ...item, allocationPct: base + extra };
    });
  };

  const renderShortlistCart = () => {
    if (!shortlistCart) return;
    if (!suiteState.shortlist.length) {
      shortlistCart.innerHTML = '<h4>Shortlist Cart</h4><p class="form-note">No suppliers selected yet.</p>';
      return;
    }

    const allocationTotal = getAllocationTotal();
    const splitOk = allocationTotal === 100;
    const totalQuantity = parseQuantityValue(suiteState.payload?.quantity || suiteState.result?.rfqAutoGeneration?.quantity || '');
    const quantityUnit = parseQuantityUnit(suiteState.payload?.quantity || suiteState.result?.rfqAutoGeneration?.quantity || '');

    shortlistCart.innerHTML = `
      <h4>Shortlist Cart (${suiteState.shortlist.length})</h4>
      <div class="ai-shortlist-total ${splitOk ? 'ok' : 'warn'}">Allocation total: ${allocationTotal}% ${splitOk ? '✓' : '(must be 100%)'}</div>
      <div class="ai-shortlist-list">
        ${suiteState.shortlist.map((item) => `
          <div class="ai-shortlist-item">
            <strong>${escapeHtml(item.name)}</strong>
            <div>${escapeHtml(item.industry || 'Industry')}</div>
            <div class="ai-shortlist-qty">${totalQuantity ? `${Math.round((totalQuantity * (Number(item.allocationPct) || 0)) / 100)} ${escapeHtml(quantityUnit)}` : 'Quantity pending'}</div>
            <div class="ai-shortlist-controls">
              <label>Split %
                <input type="number" min="0" max="100" step="1" value="${escapeHtml(String(item.allocationPct ?? 0))}" data-suite-action="allocation-change" data-supplier-id="${escapeHtml(String(item.supplierId))}" />
              </label>
              <label>Priority
                <select data-suite-action="priority-change" data-supplier-id="${escapeHtml(String(item.supplierId))}">
                  <option value="High" ${item.priority === 'High' ? 'selected' : ''}>High</option>
                  <option value="Medium" ${item.priority === 'Medium' ? 'selected' : ''}>Medium</option>
                  <option value="Low" ${item.priority === 'Low' ? 'selected' : ''}>Low</option>
                </select>
              </label>
            </div>
          </div>
        `).join('')}
      </div>
      <div class="ai-suite-actions" style="margin-top:8px;">
        <button type="button" class="ai-suite-action-btn" data-suite-action="rebalance-shortlist">Auto Balance</button>
        <button type="button" class="ai-suite-action-btn primary" data-suite-action="promote-shortlist" ${splitOk ? '' : 'disabled'}>Promote Selected To RFQ</button>
        <button type="button" class="ai-suite-action-btn" data-suite-action="clear-shortlist">Clear</button>
      </div>
    `;
  };

  const renderers = {
    aiProductMatching: (items = []) => {
      if (!items.length) return 'No product matches available.';
      return items.map((item, index) => `
        <div class="ai-suite-list-item">
          <strong>#${index + 1} ${escapeHtml(item.name || 'Product match')}</strong>
          <div>${escapeHtml(item.supplier || 'Supplier')}</div>
          <div class="ai-suite-meta">
            <span>${escapeHtml(item.category || 'Category')}</span>
            <span>${escapeHtml(item.price || 'Price TBD')}</span>
          </div>
          <div class="ai-suite-actions">
            <button type="button" class="ai-suite-action-btn" data-suite-action="use-product" data-product="${escapeHtml(item.name || '')}">Use In Prompt</button>
          </div>
        </div>
      `).join('');
    },
    supplierRecommendation: (items = []) => {
      if (!items.length) return 'No supplier recommendations available.';
      return items.map((item, index) => `
        <div class="ai-suite-list-item">
          <strong>#${index + 1} ${escapeHtml(item.name || 'Supplier')}</strong>
          <div class="ai-suite-meta">
            <span>${escapeHtml(item.industry || 'Industry')}</span>
            <span>Rating ${escapeHtml(String(item.rating ?? 'N/A'))}</span>
            <span>${item.verified ? 'Verified' : 'Unverified'}</span>
            <span>${escapeHtml(item.leadTime || 'Lead TBD')}</span>
          </div>
          <div class="ai-suite-actions">
            <button type="button" class="ai-suite-action-btn ${isSelectedSupplier(item.supplierId) ? 'primary' : ''}" data-suite-action="toggle-shortlist" data-supplier-id="${escapeHtml(String(item.supplierId || ''))}" data-supplier-name="${escapeHtml(item.name || '')}" data-supplier-industry="${escapeHtml(item.industry || '')}">${isSelectedSupplier(item.supplierId) ? 'Remove From Shortlist' : 'Add To Shortlist'}</button>
          </div>
        </div>
      `).join('');
    },
    rfqAutoGeneration: (item = {}) => `
      <div class="ai-suite-kpi-grid">
        <div class="ai-suite-kpi"><label>Product</label><strong>${escapeHtml(item.title || 'Generated RFQ')}</strong></div>
        <div class="ai-suite-kpi"><label>Quantity</label><strong>${escapeHtml(item.quantity || 'Not specified')}</strong></div>
        <div class="ai-suite-kpi"><label>Target Price</label><strong>${escapeHtml(item.targetPrice || 'TBD')}</strong></div>
        <div class="ai-suite-kpi"><label>Shortlist</label><strong>${escapeHtml((item.supplierShortlist || []).slice(0, 2).join(', ') || 'Pending')}</strong></div>
      </div>
      <div class="ai-suite-actions">
        <button type="button" class="ai-suite-action-btn primary" data-suite-action="promote-rfq">Promote To RFQ</button>
      </div>
    `,
    quoteAnalysis: (item = {}) => `
      <div class="ai-suite-kpi-grid">
        <div class="ai-suite-kpi"><label>Submitted</label><strong>${escapeHtml(String(item.submittedUnitPrice ?? 'N/A'))}</strong></div>
        <div class="ai-suite-kpi"><label>Benchmark</label><strong>${escapeHtml(String(item.categoryBenchmarkUnitPrice ?? 'N/A'))}</strong></div>
        <div class="ai-suite-kpi"><label>Variance</label><strong>${escapeHtml(String(item.variancePercent ?? 'N/A'))}%</strong></div>
        <div class="ai-suite-kpi"><label>Position</label><strong>${escapeHtml(item.position || 'N/A')}</strong></div>
      </div>
      <div class="ai-suite-list-item">${escapeHtml(item.insight || 'No pricing insight available.')}</div>
    `,
    landedCostEstimator: (item = {}) => {
      const rows = [
        ['Product Value', item.productValue],
        ['Freight', item.freight],
        ['Insurance', item.insurance],
        ['Duty', item.duty],
        ['Total Landed', item.totalLandedCost]
      ];
      return `
        <div class="ai-ladder">
          ${rows.map(([label, value]) => `<div class="ai-ladder-row"><span>${escapeHtml(label)}</span><strong>${escapeHtml(String(value ?? 'N/A'))}</strong></div>`).join('')}
        </div>
        <div class="ai-suite-meta"><span>${escapeHtml(item.route || '')}</span><span>${escapeHtml(item.incoterm || '')}</span></div>
      `;
    },
    hsCodeSuggestion: (item = {}) => `
      <div class="ai-suite-kpi-grid">
        <div class="ai-suite-kpi"><label>HS Code</label><strong>${escapeHtml(item.code || 'N/A')}</strong></div>
        <div class="ai-suite-kpi"><label>Confidence</label><strong>${escapeHtml(String(item.confidence ?? 'N/A'))}</strong></div>
      </div>
      <div class="ai-suite-list-item">${escapeHtml(item.description || '')}</div>
    `,
    tradeDocumentAssistant: (item = {}) => {
      const docs = item.requiredDocuments || [];
      return docs.length
        ? docs.map((name) => `<div class="ai-suite-list-item"><strong>${escapeHtml(name)}</strong></div>`).join('')
        : 'No document checklist available.';
    },
    riskScoring: (item = {}) => `
      <div class="ai-suite-kpi-grid">
        <div class="ai-suite-kpi"><label>Risk Score</label><strong>${escapeHtml(String(item.score ?? 'N/A'))}</strong></div>
        <div class="ai-suite-kpi"><label>Risk Band</label><span class="ai-suite-badge ${escapeHtml(normalizeBandClass(item.band || 'medium'))}">${escapeHtml(item.band || 'Unknown')}</span></div>
      </div>
      ${(item.drivers || []).map((driver) => `<div class="ai-suite-list-item">${escapeHtml(driver)}</div>`).join('')}
    `,
    chatTranslation: (item = {}) => `
      <div class="ai-suite-list-item"><strong>Original (${escapeHtml(item.sourceLanguage || 'en')})</strong><div>${escapeHtml(item.original || 'N/A')}</div></div>
      <div class="ai-suite-list-item"><strong>Translated (${escapeHtml(item.targetLanguage || 'hi')})</strong><div>${escapeHtml(item.translated || 'N/A')}</div></div>
    `,
    negotiationAssistant: (item = {}) => `
      <div class="ai-suite-kpi-grid">
        <div class="ai-suite-kpi"><label>Suggested Counter</label><strong>${escapeHtml(item.suggestedCounterPrice || 'N/A')}</strong></div>
      </div>
      ${(item.suggestedTerms || []).map((term) => `<div class="ai-suite-list-item">${escapeHtml(term)}</div>`).join('')}
      <div class="ai-suite-list-item">${escapeHtml(item.suggestedMessage || '')}</div>
      <div class="ai-suite-actions">
        <button type="button" class="ai-suite-action-btn" data-suite-action="apply-counter">Apply To Negotiation Message</button>
      </div>
    `,
    fraudDetection: (item = {}) => `
      <div class="ai-suite-kpi-grid">
        <div class="ai-suite-kpi"><label>Risk Level</label><span class="ai-suite-badge ${escapeHtml(normalizeBandClass(item.riskLevel || 'normal'))}">${escapeHtml(item.riskLevel || 'Normal')}</span></div>
      </div>
      ${(item.flags || []).length
        ? (item.flags || []).map((flag) => `<div class="ai-suite-list-item">${escapeHtml(flag)}</div>`).join('')
        : '<div class="ai-suite-list-item">No fraud flags from current signal set.</div>'}
      <div class="ai-suite-list-item">${escapeHtml(item.recommendation || '')}</div>
    `
  };

  const renderValue = (key, value) => {
    const target = outputMap[key];
    if (!target) return;
    const renderer = renderers[key];
    if (!renderer) {
      printValue(target, value);
      return;
    }
    target.innerHTML = renderer(value || {});
  };

  if (suitePanel) {
    suitePanel.addEventListener('click', (event) => {
      const button = event.target.closest('[data-suite-action]');
      if (!button) return;

      const action = button.dataset.suiteAction;
      if (action === 'use-product') {
        const name = button.dataset.product || '';
        const requirementInput = $('#aiSuiteRequirement');
        if (requirementInput && name) {
          requirementInput.value = name;
          requirementInput.focus();
        }
      }

      if (action === 'apply-counter') {
        const suggestedCounter = suiteState.result?.negotiationAssistant?.suggestedCounterPrice || '';
        const suggestedMessage = suiteState.result?.negotiationAssistant?.suggestedMessage || '';
        const quoteInput = $('#aiSuiteQuotePrice');
        const messageInput = $('#aiSuiteMessage');
        if (quoteInput && suggestedCounter) quoteInput.value = suggestedCounter;
        if (messageInput && suggestedMessage) messageInput.value = suggestedMessage;
      }

      if (action === 'promote-rfq') {
        const rfq = suiteState.result?.rfqAutoGeneration || {};
        const suppliers = suiteState.result?.supplierRecommendation || [];
        const draft = {
          source: 'ai-suite',
          product: rfq.title || suiteState.payload?.requirement || 'AI RFQ',
          quantity: rfq.quantity || suiteState.payload?.quantity || '',
          targetPrice: rfq.targetPrice || suiteState.payload?.quotePrice || suiteState.payload?.budget || '',
          notes: suiteState.payload?.requirement || '',
          industry: suiteState.payload?.industry || '',
          supplierIds: suppliers.map((item) => item.supplierId).filter(Boolean),
          supplierNames: suppliers.map((item) => item.name).filter(Boolean)
        };
        saveRfqDraft(draft);
        window.location.href = 'negotiate-order.html?role=client&source=huhu-ai';
      }

      if (action === 'toggle-shortlist') {
        const supplierId = Number(button.dataset.supplierId || 0);
        const supplierName = button.dataset.supplierName || '';
        const supplierIndustry = button.dataset.supplierIndustry || '';
        if (!supplierId || !supplierName) return;

        if (isSelectedSupplier(supplierId)) {
          suiteState.shortlist = suiteState.shortlist.filter((item) => Number(item.supplierId) !== supplierId);
          rebalanceAllocations();
        } else {
          suiteState.shortlist.push({ supplierId, name: supplierName, industry: supplierIndustry, allocationPct: 0, priority: 'Medium' });
          rebalanceAllocations();
        }

        renderShortlistCart();
        renderValue('supplierRecommendation', suiteState.result?.supplierRecommendation || []);
      }

      if (action === 'rebalance-shortlist') {
        rebalanceAllocations();
        renderShortlistCart();
      }

      if (action === 'clear-shortlist') {
        suiteState.shortlist = [];
        renderShortlistCart();
        renderValue('supplierRecommendation', suiteState.result?.supplierRecommendation || []);
      }

      if (action === 'promote-shortlist') {
        if (!suiteState.shortlist.length) return;
        if (getAllocationTotal() !== 100) {
          alert('Supplier split must total 100% before promoting to RFQ.');
          return;
        }
        const rfq = suiteState.result?.rfqAutoGeneration || {};
        const totalQuantity = parseQuantityValue(rfq.quantity || suiteState.payload?.quantity || '');
        const quantityUnit = parseQuantityUnit(rfq.quantity || suiteState.payload?.quantity || '');
        const allocationNotes = suiteState.shortlist
          .map((item) => {
            const allocatedQty = totalQuantity ? Math.round((totalQuantity * (Number(item.allocationPct) || 0)) / 100) : null;
            return `${item.name}: ${item.allocationPct}%${allocatedQty !== null ? ` = ${allocatedQty} ${quantityUnit}` : ''} (${item.priority} priority)`;
          })
          .join('; ');
        const draft = {
          source: 'ai-shortlist-cart',
          product: rfq.title || suiteState.payload?.requirement || 'AI RFQ',
          quantity: rfq.quantity || suiteState.payload?.quantity || '',
          targetPrice: rfq.targetPrice || suiteState.payload?.quotePrice || suiteState.payload?.budget || '',
          notes: `${suiteState.payload?.requirement || ''}\nSupplier split plan: ${allocationNotes}`.trim(),
          industry: suiteState.payload?.industry || '',
          supplierIds: suiteState.shortlist.map((item) => item.supplierId),
          supplierNames: suiteState.shortlist.map((item) => item.name)
        };
        saveRfqDraft(draft);
        window.location.href = 'negotiate-order.html?role=client&source=huhu-ai';
      }
    });

    suitePanel.addEventListener('change', (event) => {
      const target = event.target;
      if (!(target instanceof HTMLInputElement || target instanceof HTMLSelectElement)) return;
      const action = target.dataset.suiteAction;
      const supplierId = Number(target.dataset.supplierId || 0);
      if (!supplierId) return;
      const supplier = suiteState.shortlist.find((item) => Number(item.supplierId) === supplierId);
      if (!supplier) return;

      if (action === 'allocation-change') {
        const value = Math.max(0, Math.min(100, Number(target.value) || 0));
        supplier.allocationPct = value;
        renderShortlistCart();
      }

      if (action === 'priority-change') {
        supplier.priority = target.value || 'Medium';
        renderShortlistCart();
      }
    });
  }

  renderShortlistCart();
  probeSuiteEngineHealth();
  window.setInterval(probeSuiteEngineHealth, 60000);

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) probeSuiteEngineHealth();
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const payload = {
      requirement: $('#aiSuiteRequirement')?.value?.trim() || '',
      industry: $('#aiSuiteIndustry')?.value || '',
      budget: $('#agentBudget')?.value || '',
      quantity: $('#aiSuiteQuantity')?.value?.trim() || '',
      quotePrice: $('#aiSuiteQuotePrice')?.value?.trim() || '',
      incoterm: 'FOB',
      originPort: 'Mumbai',
      destinationPort: 'New York',
      sourceLanguage: 'en',
      targetLanguage: $('#aiSuiteTargetLanguage')?.value || 'hi',
      message: $('#aiSuiteMessage')?.value?.trim() || ''
    };

    if (!payload.requirement) return;

    if (runBtn) {
      runBtn.setAttribute('disabled', 'disabled');
      runBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Running AI';
    }

    const fallback = buildFallbackTradeIntel(payload);
    const result = await postJSON('/ai/trade-intel', payload, fallback);
    suiteState.result = result;
    suiteState.payload = payload;
    suiteState.shortlist = [];
    renderShortlistCart();

    Object.entries(outputMap).forEach(([key, target]) => {
      if (!target) return;
      renderValue(key, result[key] || fallback[key]);
    });

    if (runBtn) {
      runBtn.removeAttribute('disabled');
      runBtn.innerHTML = '<i class="fas fa-wand-magic-sparkles"></i> Run AI Suite';
    }
  });
}

function initStickyHeaderAndFlyout() {
  const header = $('#navbar');
  const catTrigger = $('.ali-cat-trigger');
  const flyout = $('#aliCatFlyout');
  if (!header || !catTrigger || !flyout) return;

  // Scroll-condensed header behavior
  let lastScrollY = 0;
  const handleHeaderScroll = () => {
    const currentScrollY = window.scrollY;
    const shouldCondense = currentScrollY > 120;
    header.classList.toggle('condensed', shouldCondense);
    lastScrollY = currentScrollY;
  };
  
  window.addEventListener('scroll', handleHeaderScroll, { passive: true });
  handleHeaderScroll();

  // Category flyout toggle
  catTrigger.addEventListener('click', (e) => {
    e.preventDefault();
    const isHidden = flyout.hasAttribute('hidden');
    if (isHidden) {
      flyout.removeAttribute('hidden');
      flyout.setAttribute('aria-hidden', 'false');
    } else {
      flyout.setAttribute('hidden', 'hidden');
      flyout.setAttribute('aria-hidden', 'true');
    }
  });

  // Close flyout on click outside
  document.addEventListener('click', (e) => {
    const isClickInFlyout = flyout.contains(e.target);
    const isClickOnTrigger = catTrigger.contains(e.target);
    if (!isClickInFlyout && !isClickOnTrigger && !flyout.hasAttribute('hidden')) {
      flyout.setAttribute('hidden', 'hidden');
      flyout.setAttribute('aria-hidden', 'true');
    }
  });

  // Close flyout on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !flyout.hasAttribute('hidden')) {
      flyout.setAttribute('hidden', 'hidden');
      flyout.setAttribute('aria-hidden', 'true');
    }
  });
}

function initAiRfqFlow() {
  const trigger = $('#aliRfqAiTrigger');
  const backdrop = $('#aliRfqAiBackdrop');
  const modal = $('#aliRfqAiModal');
  const closeBtn = $('#aliRfqAiClose');
  const form = $('#aliRfqAiForm');
  const input = $('#aliRfqAiInput');
  const conversation = $('#aliRfqAiConversation');
  const skipBtn = $('#aliRfqAiSkip');
  const generateBtn = $('#aliRfqAiGenerate');

  if (!trigger || !modal || !backdrop) return;

  const rfqState = {
    product: '',
    quantity: '',
    category: '',
    certifications: '',
    timeline: '',
    notes: '',
    step: 0
  };

  const questions = [
    {
      ask: "What product are you looking to source?",
      key: 'product',
      hint: "Example: Organic cotton t-shirts or FDA supplements",
      suggestions: ['Organic cotton apparel', 'FDA supplements', 'Custom machinery', 'Auto components']
    },
    {
      ask: "How many units do you need? (MOQ or typical order)",
      key: 'quantity',
      hint: "Example: 5,000 pcs or 10 tons",
      suggestions: ['500-1,000 units', '5,000-10,000 units', '50,000+ units', 'Bulk (100+ tons)']
    },
    {
      ask: "What category best fits your product?",
      key: 'category',
      type: 'category',
      options: ['Textiles & Apparel', 'Pharmaceuticals', 'Agriculture & Food', 'Auto Components', 'Handicrafts', 'Other'],
      suggestions: []
    },
    {
      ask: "Are there any certifications or compliance requirements? (Optional - press Skip to continue)",
      key: 'certifications',
      hint: "Example: FDA, ISO 9001, Organic, or leave blank",
      suggestions: ['FDA compliant', 'ISO 9001', 'Organic certified', 'IATF 16949', 'None'],
      optional: true
    },
    {
      ask: "When do you need this by? (Optional)",
      key: 'timeline',
      hint: "Example: ASAP, within 30 days, or leave blank",
      suggestions: ['ASAP', 'Within 2 weeks', 'Within 30 days', 'Flexible'],
      optional: true
    }
  ];

  const setOpen = (nextOpen) => {
    if (nextOpen) {
      backdrop.removeAttribute('hidden');
      modal.removeAttribute('hidden');
      modal.setAttribute('aria-hidden', 'false');
      input.focus();
    } else {
      backdrop.setAttribute('hidden', 'hidden');
      modal.setAttribute('hidden', 'hidden');
      modal.setAttribute('aria-hidden', 'true');
    }
  };

  const addMessage = (text, type = 'system', suggestions = []) => {
    const message = document.createElement('div');
    message.className = `ali-rfq-ai-message ${type}`;
    
    const avatar = document.createElement('div');
    avatar.className = 'ali-rfq-ai-avatar';
    avatar.innerHTML = type === 'system' ? '<i class="fas fa-robot"></i>' : '<i class="fas fa-user"></i>';
    
    const textDiv = document.createElement('div');
    textDiv.className = 'ali-rfq-ai-text';
    
    const textContent = document.createElement('p');
    textContent.textContent = text;
    textDiv.appendChild(textContent);
    
    if (suggestions.length > 0 && type === 'system') {
      const suggestionsDiv = document.createElement('div');
      suggestionsDiv.className = 'ali-rfq-ai-suggestions';
      suggestions.forEach((suggestion) => {
        const suggestionBtn = document.createElement('button');
        suggestionBtn.type = 'button';
        suggestionBtn.className = 'ali-rfq-ai-suggestion';
        suggestionBtn.textContent = suggestion;
        suggestionBtn.addEventListener('click', (e) => {
          e.preventDefault();
          input.value = suggestion;
          form.dispatchEvent(new Event('submit'));
        });
        suggestionsDiv.appendChild(suggestionBtn);
      });
      textDiv.appendChild(suggestionsDiv);
    }
    
    if (type === 'system') {
      message.appendChild(avatar);
      message.appendChild(textDiv);
    } else {
      message.appendChild(textDiv);
      message.appendChild(avatar);
    }
    
    conversation.appendChild(message);
    conversation.scrollTop = conversation.scrollHeight;
  };

  const askNextQuestion = () => {
    if (rfqState.step >= questions.length) {
      generateRfq();
      return;
    }
    
    const q = questions[rfqState.step];
    input.placeholder = q.hint;
    input.value = '';
    
    if (q.type === 'category') {
      addMessage(`${q.ask} Please select one:`, 'system');
      const categoryButtons = document.createElement('div');
      categoryButtons.className = 'ali-rfq-ai-suggestions';
      q.options.forEach((option) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'ali-rfq-ai-suggestion';
        btn.textContent = option;
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          rfqState[q.key] = option;
          addMessage(option, 'user');
          rfqState.step++;
          setTimeout(askNextQuestion, 400);
        });
        categoryButtons.appendChild(btn);
      });
      conversation.appendChild(categoryButtons);
      conversation.scrollTop = conversation.scrollHeight;
    } else {
      addMessage(q.ask, 'system', q.suggestions);
    }
  };

  const generateRfq = () => {
    addMessage('Perfect! Let me generate your RFQ...', 'system');
    
    setTimeout(() => {
      const draft = {
        product: rfqState.product,
        quantity: rfqState.quantity,
        category: rfqState.category,
        certifications: rfqState.certifications,
        timeline: rfqState.timeline,
        notes: `Looking for: ${rfqState.product}\nOrder Quantity: ${rfqState.quantity}\nCategory: ${rfqState.category}${rfqState.certifications ? `\nCertifications: ${rfqState.certifications}` : ''}${rfqState.timeline ? `\nTimeline: ${rfqState.timeline}` : ''}`,
        source: 'huhu-ai',
        generatedAt: new Date().toISOString()
      };
      
      saveRfqDraft(draft);
      
      addMessage(
        `Great! I've created your RFQ for "${rfqState.product}". Ready to find suppliers?`,
        'system'
      );
      
      input.style.display = 'none';
      form.style.display = 'none';
      skipBtn.style.display = 'none';
      generateBtn.style.display = 'block';
      generateBtn.innerHTML = '<i class="fas fa-arrow-right"></i> Find Suppliers Now';
    }, 800);
  };

  trigger.addEventListener('click', () => {
    rfqState.product = '';
    rfqState.quantity = '';
    rfqState.category = '';
    rfqState.certifications = '';
    rfqState.timeline = '';
    rfqState.step = 0;
    conversation.innerHTML = '';
    input.style.display = '';
    form.style.display = '';
    skipBtn.style.display = '';
    generateBtn.style.display = 'none';
    setOpen(true);
    setTimeout(() => askNextQuestion(), 300);
  });

  closeBtn.addEventListener('click', () => {
    setOpen(false);
  });

  backdrop.addEventListener('click', () => {
    setOpen(false);
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const value = input.value.trim();
    if (!value) return;
    
    const q = questions[rfqState.step];
    rfqState[q.key] = value;
    addMessage(value, 'user');
    
    rfqState.step++;
    input.value = '';
    setTimeout(askNextQuestion, 400);
  });

  skipBtn.addEventListener('click', () => {
    const q = questions[rfqState.step];
    if (q.optional) {
      rfqState[q.key] = '';
      addMessage('Skipping...', 'user');
      rfqState.step++;
      setTimeout(askNextQuestion, 300);
    }
  });

  generateBtn.addEventListener('click', () => {
    window.location.href = 'pages/negotiate-order.html?source=huhu-ai';
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.hasAttribute('hidden')) {
      setOpen(false);
    }
  });

  // Ensure modal is hidden on page load
  backdrop.setAttribute('hidden', 'hidden');
  modal.setAttribute('hidden', 'hidden');
  modal.setAttribute('aria-hidden', 'true');
}

document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initMarketplaceSearch();
  initHorizontalScrollers();
  initInquiryDrawer();
  initStickyHeaderAndFlyout();
  initAiRfqFlow();
  initSupplierDirectory();
  initProductCatalogPage();
  initRegisterPage();
  initLoginPage();
  initClientDashboard();
  initSupplierDashboard();
  initNegotiateOrderPage();
  initAgentPage();
  initAiTradeSuite();
});
