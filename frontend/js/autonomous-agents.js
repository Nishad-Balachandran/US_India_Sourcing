(function () {
  const sourceModules = [
    {
      icon: 'fa-bolt',
      title: 'Demand Signal Intake Agent',
      summary: 'Parses chat, ERP alerts, and replenishment triggers into structured sourcing briefs.',
      outputs: ['Category intent', 'Budget guardrails', 'Lead-time target'],
      cadence: 'Real-time'
    },
    {
      icon: 'fa-magnifying-glass-chart',
      title: 'Supplier Scout Agent',
      summary: 'Scans marketplace adapters and internal catalogs to rank supplier-fit lanes.',
      outputs: ['Top suppliers', 'Coverage gaps', 'Country split'],
      cadence: 'Every 15 min'
    },
    {
      icon: 'fa-shield-check',
      title: 'Compliance Gatekeeper Agent',
      summary: 'Applies documentation, certification, and trade-rule checks before RFQ promotion.',
      outputs: ['Pass/fail policy', 'Missing docs', 'Risk score'],
      cadence: 'Per shortlist'
    },
    {
      icon: 'fa-file-contract',
      title: 'RFQ Autopilot Agent',
      summary: 'Converts qualified lanes into RFQ drafts with terms, milestones, and inspection gates.',
      outputs: ['RFQ draft', 'Escrow milestones', 'Negotiation brief'],
      cadence: 'On policy pass'
    }
  ];

  const marketplaceAdapters = [
    {
      name: 'SourcingGPT-style Adapter',
      ref: 'SourcingGPT.ai reference',
      style: 'conversational',
      region: 'global',
      strength: 'Intent-to-shortlist reasoning with prompt-native procurement flows.',
      bestFor: 'Exploratory category discovery and multi-supplier comparisons.'
    },
    {
      name: 'IndiaMART-style Adapter',
      ref: 'IndiaMART reference',
      style: 'catalog',
      region: 'india',
      strength: 'Dense supplier catalogs, local cluster coverage, and quick quote requests.',
      bestFor: 'India-first supplier depth and high-response RFQ bursts.'
    },
    {
      name: 'Global Sources-style Adapter',
      ref: 'Global Sources reference',
      style: 'catalog',
      region: 'global',
      strength: 'Export-ready manufacturer profiles and certification-rich sourcing lanes.',
      bestFor: 'Cross-border buying programs and verified production sourcing.'
    },
    {
      name: 'Find My Factory-style Adapter',
      ref: 'Find My Factory reference',
      style: 'factory',
      region: 'india',
      strength: 'Factory matching and production capability validation flows.',
      bestFor: 'OEM/ODM projects needing manufacturing partner qualification.'
    },
    {
      name: 'Fairmarkit-style Adapter',
      ref: 'Fairmarkit reference',
      style: 'tailspend',
      region: 'us',
      strength: 'Tail-spend automation and tactical procurement optimization.',
      bestFor: 'Low-value, high-volume sourcing events and spend control.'
    }
  ];

  const playbook = [
    'Capture demand signal from chat, planning system, or buyer trigger.',
    'Route brief to sourcing and marketplace adapter agents by category fit.',
    'Aggregate supplier lanes and run compliance/risk policy gates.',
    'Auto-generate RFQ with negotiation strategy and escrow milestones.',
    'Promote to execution workflow: sample, PO, production, inspection, shipping.'
  ];

  const policyPacks = [
    {
      name: 'Fast Launch Pack',
      items: ['2-supplier minimum', 'Lead-time under 21 days', 'Auto sample request']
    },
    {
      name: 'Regulated Import Pack',
      items: ['Mandatory cert docs', 'Inspection before shipment', 'Customs pre-check enabled']
    },
    {
      name: 'Cost Guardrail Pack',
      items: ['Benchmark delta cap', 'Counter-offer auto draft', 'Tail-spend alerting']
    }
  ];

  const executionSteps = [
    {
      key: 'capture',
      title: 'Capture',
      detail: 'Normalize demand signal from buyer, chat, or planning trigger.'
    },
    {
      key: 'route',
      title: 'Route',
      detail: 'Route brief to sourcing and marketplace adapter agents.'
    },
    {
      key: 'aggregate',
      title: 'Aggregate',
      detail: 'Combine supplier lanes and apply policy/risk gates.'
    },
    {
      key: 'rfq',
      title: 'RFQ',
      detail: 'Generate commercial package, negotiation brief, and escrow milestones.'
    },
    {
      key: 'promote',
      title: 'Promote',
      detail: 'Prepare execution workflow handoff for sample, PO, and shipment.'
    }
  ];

  const adapterByIndustry = {
    'Textiles & Apparel': ['IndiaMART-style Adapter', 'Global Sources-style Adapter'],
    Pharmaceuticals: ['SourcingGPT-style Adapter', 'Global Sources-style Adapter'],
    'Agriculture & Food': ['IndiaMART-style Adapter', 'Global Sources-style Adapter'],
    'Auto Components': ['Find My Factory-style Adapter', 'Global Sources-style Adapter'],
    'Handicrafts & Decor': ['IndiaMART-style Adapter', 'SourcingGPT-style Adapter']
  };

  const executionState = {
    rfqDraft: null,
    result: null
  };

  const riskClass = (band) => {
    const normalized = String(band || '').toLowerCase();
    if (normalized.includes('low') || normalized.includes('normal')) return 'done';
    if (normalized.includes('high')) return 'warn';
    return 'running';
  };

  const formatEscrowMilestones = (targetPrice, quantity) => [
    `30% on sample approval for ${quantity || 'initial quantity'}`,
    '40% on production readiness and document verification',
    `30% on inspection pass and shipment release at ${targetPrice || 'agreed price'}`
  ];

  const setHtml = (id, html) => {
    const target = document.getElementById(id);
    if (target) target.innerHTML = html;
  };

  const renderStepBoard = (statuses = {}) => {
    const target = document.getElementById('executionStepBoard');
    if (!target) return;
    target.innerHTML = executionSteps.map((step, index) => {
      const state = statuses[step.key] || 'pending';
      const label = state === 'done' ? 'Done' : state === 'running' ? 'Running' : state === 'warn' ? 'Review' : 'Pending';
      return `
        <article class="execution-step-card">
          <strong>${index + 1}. ${step.title}</strong>
          <p>${step.detail}</p>
          <span class="execution-step-state ${state}">${label}</span>
        </article>
      `;
    }).join('');
  };

  const renderOverviewPage = () => {
    const moduleGrid = document.getElementById('sourceAgentModules');
    const adapterGrid = document.getElementById('marketplaceAdapterGrid');
    const timeline = document.getElementById('autonomousPlaybookTimeline');

    if (moduleGrid) {
      moduleGrid.innerHTML = sourceModules.map((item) => `
        <article class="autonomous-module-card">
          <div class="autonomous-module-head"><i class="fas ${item.icon}"></i><h4>${item.title}</h4></div>
          <p>${item.summary}</p>
          <div class="autonomous-chip-row">${item.outputs.map((o) => `<span>${o}</span>`).join('')}</div>
          <small>Cadence: ${item.cadence}</small>
        </article>
      `).join('');
    }

    if (adapterGrid) {
      adapterGrid.innerHTML = marketplaceAdapters.map((item) => `
        <article class="autonomous-adapter-card">
          <h4>${item.name}</h4>
          <p class="adapter-ref">${item.ref}</p>
          <p>${item.strength}</p>
          <div class="autonomous-chip-row">
            <span>${item.style}</span>
            <span>${item.region}</span>
          </div>
          <p><strong>Best for:</strong> ${item.bestFor}</p>
        </article>
      `).join('');
    }

    if (timeline) {
      timeline.innerHTML = playbook.map((step) => `<li>${step}</li>`).join('');
    }

    renderStepBoard();

    const form = document.getElementById('autonomousExecutionForm');
    const promoteBtn = document.getElementById('promoteExecutionRfqBtn');
    const runBtn = document.getElementById('runExecutionPlaybookBtn');
    if (!form || !runBtn || !promoteBtn) return;

    const renderIntentOutput = (payload, graphResult) => {
      const parsed = graphResult.parsedBrief || {};
      setHtml('executionIntentOutput', `
        <div class="autonomous-output-line"><strong>Signal source:</strong> ${escapeHtml(payload.signalSource)}</div>
        <div class="autonomous-output-line"><strong>Demand signal:</strong> ${escapeHtml(payload.requirement)}</div>
        <div class="autonomous-output-chip-row">
          <span>${escapeHtml(parsed.product || payload.requirement)}</span>
          <span>${escapeHtml(parsed.quantity ? `${parsed.quantity} ${parsed.quantityUnit || 'units'}` : (payload.quantity || 'Quantity pending'))}</span>
          <span>${escapeHtml(parsed.budgetPerUnit ? `$${Number(parsed.budgetPerUnit).toFixed(2)}/unit` : (payload.budget || 'Budget open'))}</span>
        </div>
      `);
    };

    const renderRoutingOutput = (payload) => {
      const adapters = adapterByIndustry[payload.industry] || ['SourcingGPT-style Adapter', 'Fairmarkit-style Adapter'];
      const agents = [
        'Demand Signal Intake Agent',
        'Supplier Scout Agent',
        'Compliance Gatekeeper Agent',
        'RFQ Autopilot Agent'
      ];
      setHtml('executionRoutingOutput', `
        <div class="autonomous-output-line"><strong>Industry route:</strong> ${escapeHtml(payload.industry || 'Auto-detect')}</div>
        <div class="autonomous-output-line"><strong>Activated agent chain:</strong> ${escapeHtml(agents.join(' -> '))}</div>
        <div class="autonomous-output-chip-row">${adapters.map((item) => `<span>${escapeHtml(item)}</span>`).join('')}</div>
      `);
    };

    const renderAggregationOutput = (graphResult, intelResult) => {
      const suppliers = (graphResult.supplierComparison || []).slice(0, 3);
      const requiredDocs = intelResult.tradeDocumentAssistant?.requiredDocuments || [];
      const riskBand = intelResult.riskScoring?.band || 'Medium';
      const fraudLevel = intelResult.fraudDetection?.riskLevel || 'Normal';
      setHtml('executionAggregationOutput', `
        <div class="autonomous-output-line"><strong>Risk band:</strong> ${escapeHtml(riskBand)} | <strong>Fraud watch:</strong> ${escapeHtml(fraudLevel)}</div>
        <div class="autonomous-output-chip-row">${requiredDocs.slice(0, 4).map((item) => `<span>${escapeHtml(item)}</span>`).join('') || '<span>No required docs returned</span>'}</div>
        ${suppliers.length ? suppliers.map((item) => `<div class="autonomous-output-line"><strong>${escapeHtml(item.supplier || 'Supplier')}</strong> | Lead ${escapeHtml(item.leadTime || 'TBD')} | Unit ${escapeHtml(item.estimatedUnitPrice || 'N/A')} | Certs ${(item.certifications || []).map((cert) => escapeHtml(cert)).join(', ') || 'Pending'}</div>`).join('') : '<div class="autonomous-output-line">No supplier lanes returned from agent graph.</div>'}
      `);
    };

    const renderRfqOutput = (intelResult, payload) => {
      const rfq = intelResult.rfqAutoGeneration || {};
      const negotiation = intelResult.negotiationAssistant || {};
      const milestones = formatEscrowMilestones(rfq.targetPrice || payload.budget, rfq.quantity || payload.quantity);
      setHtml('executionRfqOutput', `
        <div class="autonomous-output-line"><strong>RFQ title:</strong> ${escapeHtml(rfq.title || payload.requirement)}</div>
        <div class="autonomous-output-line"><strong>Target price:</strong> ${escapeHtml(rfq.targetPrice || payload.budget || 'TBD')}</div>
        <div class="autonomous-output-line"><strong>Suggested counter:</strong> ${escapeHtml(negotiation.suggestedCounterPrice || 'N/A')}</div>
        <div class="autonomous-output-line"><strong>Negotiation message:</strong> ${escapeHtml(negotiation.suggestedMessage || 'No negotiation message generated.')}</div>
        <div class="autonomous-output-chip-row">${milestones.map((item) => `<span>${escapeHtml(item)}</span>`).join('')}</div>
      `);
    };

    const renderPromotionOutput = (draft, intelResult) => {
      const shortlist = draft.supplierNames || [];
      const route = intelResult.landedCostEstimator?.route || 'Origin -> Buyer destination';
      setHtml('executionPromotionOutput', `
        <div class="autonomous-output-line"><strong>Workflow status:</strong> RFQ package ready for negotiation workspace</div>
        <div class="autonomous-output-line"><strong>Execution path:</strong> Sample -> PO -> Production -> Inspection -> Shipping</div>
        <div class="autonomous-output-line"><strong>Route:</strong> ${escapeHtml(route)}</div>
        <div class="autonomous-output-chip-row">${shortlist.map((item) => `<span>${escapeHtml(item)}</span>`).join('') || '<span>Shortlist pending</span>'}</div>
      `);
    };

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      const payload = {
        signalSource: document.getElementById('executionSignalSource')?.value || 'Buyer trigger',
        industry: document.getElementById('executionIndustry')?.value || '',
        quantity: document.getElementById('executionQuantity')?.value?.trim() || '',
        budget: document.getElementById('executionBudget')?.value?.trim() || '',
        requirement: document.getElementById('executionPrompt')?.value?.trim() || ''
      };

      if (!payload.requirement) return;

      executionState.rfqDraft = null;
      executionState.result = null;
      promoteBtn.disabled = true;
      runBtn.disabled = true;
      runBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Running Playbook';

      renderStepBoard({ capture: 'running' });

      const graphFallback = {
        success: true,
        engine: 'fallback-pipeline',
        parsedBrief: {
          product: payload.requirement,
          quantity: Number(String(payload.quantity || '').match(/(\d+)/)?.[1] || 0),
          quantityUnit: String(payload.quantity || '').replace(/^[\d,\.\s]+/, '') || 'units',
          budgetPerUnit: null,
          compareRequested: /compare/i.test(payload.requirement)
        },
        supplierComparison: [],
        reasoning: { nextActions: ['Collect supplier offers', 'Check certification package', 'Prepare RFQ handoff'] },
        workflow: []
      };

      const graphResult = await postJSON('/ai/agent-graph', {
        requirement: payload.requirement,
        industry: payload.industry,
        budget: payload.budget
      }, graphFallback);

      renderIntentOutput(payload, graphResult);
      renderStepBoard({ capture: 'done', route: 'running' });

      renderRoutingOutput(payload);
      renderStepBoard({ capture: 'done', route: 'done', aggregate: 'running' });

      const intelPayload = {
        requirement: graphResult.parsedBrief?.product || payload.requirement,
        industry: payload.industry,
        budget: payload.budget,
        quantity: payload.quantity,
        quotePrice: payload.budget,
        incoterm: 'FOB',
        originPort: 'Mumbai',
        destinationPort: 'New York',
        sourceLanguage: 'en',
        targetLanguage: 'hi',
        message: `Please confirm quotation, documentation, and execution timeline for ${payload.requirement}.`
      };

      const tradeFallback = {
        rfqAutoGeneration: {
          title: payload.requirement,
          quantity: payload.quantity,
          targetPrice: payload.budget,
          supplierShortlist: []
        },
        riskScoring: { score: 50, band: 'Medium', drivers: ['Budget pending', 'Supplier validation pending'] },
        fraudDetection: { riskLevel: 'Normal', flags: [], recommendation: 'Continue with validation steps.' },
        tradeDocumentAssistant: { requiredDocuments: ['Commercial Invoice', 'Packing List'] },
        negotiationAssistant: { suggestedCounterPrice: payload.budget || 'TBD', suggestedMessage: 'Please share your best quote and confirm compliance documents.' },
        landedCostEstimator: { route: 'Mumbai -> New York' },
        supplierRecommendation: []
      };

      const intelResult = await postJSON('/ai/trade-intel', intelPayload, tradeFallback);
      renderAggregationOutput(graphResult, intelResult);

      const aggregateState = riskClass(intelResult.riskScoring?.band || intelResult.fraudDetection?.riskLevel || 'Medium');
      renderStepBoard({ capture: 'done', route: 'done', aggregate: aggregateState, rfq: 'running' });

      renderRfqOutput(intelResult, payload);

      const comparisonSuppliers = (graphResult.supplierComparison || []).map((item) => item.supplier).filter(Boolean);
      const recommendedSuppliers = (intelResult.supplierRecommendation || []).map((item) => item.name).filter(Boolean);
      const supplierNames = [...new Set([...recommendedSuppliers, ...comparisonSuppliers])];
      const draft = {
        source: 'autonomous-execution-playbook',
        product: intelResult.rfqAutoGeneration?.title || payload.requirement,
        quantity: intelResult.rfqAutoGeneration?.quantity || payload.quantity,
        targetPrice: intelResult.rfqAutoGeneration?.targetPrice || payload.budget,
        notes: [
          `Signal source: ${payload.signalSource}`,
          `Demand signal: ${payload.requirement}`,
          `Negotiation strategy: ${intelResult.negotiationAssistant?.suggestedMessage || 'Pending'}`,
          `Risk band: ${intelResult.riskScoring?.band || 'Unknown'}`
        ].join('\n'),
        industry: payload.industry,
        supplierNames
      };

      executionState.rfqDraft = draft;
      executionState.result = { graphResult, intelResult };

      renderStepBoard({ capture: 'done', route: 'done', aggregate: aggregateState, rfq: 'done', promote: 'done' });
      renderPromotionOutput(draft, intelResult);

      promoteBtn.disabled = false;
      runBtn.disabled = false;
      runBtn.innerHTML = '<i class="fas fa-play"></i> Run Agentic Execution Playbook';
    });

    promoteBtn.addEventListener('click', () => {
      if (!executionState.rfqDraft) return;
      saveRfqDraft(executionState.rfqDraft);
      window.location.href = 'negotiate-order.html?role=client&source=autonomous-execution';
    });
  };

  const renderMarketplacePage = () => {
    const styleSelect = document.getElementById('adapterStyleSelect');
    const regionSelect = document.getElementById('adapterRegionSelect');
    const commandGrid = document.getElementById('adapterCommandGrid');
    const policyGrid = document.getElementById('policyPackGrid');

    const renderAdapters = () => {
      if (!commandGrid) return;
      const style = styleSelect ? styleSelect.value : 'all';
      const region = regionSelect ? regionSelect.value : 'all';
      const filtered = marketplaceAdapters.filter((item) => {
        const styleMatch = style === 'all' || item.style === style;
        const regionMatch = region === 'all' || item.region === region;
        return styleMatch && regionMatch;
      });

      commandGrid.innerHTML = filtered.length
        ? filtered.map((item) => `
          <article class="autonomous-adapter-card">
            <h4>${item.name}</h4>
            <p class="adapter-ref">${item.ref}</p>
            <p>${item.strength}</p>
            <div class="autonomous-chip-row"><span>${item.style}</span><span>${item.region}</span></div>
            <p><strong>Best for:</strong> ${item.bestFor}</p>
          </article>
        `).join('')
        : '<article class="autonomous-adapter-card"><h4>No adapters found</h4><p>Try broadening style or region filters.</p></article>';
    };

    renderAdapters();

    if (styleSelect) styleSelect.addEventListener('change', renderAdapters);
    if (regionSelect) regionSelect.addEventListener('change', renderAdapters);

    if (policyGrid) {
      policyGrid.innerHTML = policyPacks.map((pack) => `
        <article class="autonomous-policy-card">
          <h4>${pack.name}</h4>
          <ul>${pack.items.map((item) => `<li>${item}</li>`).join('')}</ul>
        </article>
      `).join('');
    }
  };

  document.addEventListener('DOMContentLoaded', () => {
    const page = document.body?.dataset?.autonomousPage;
    if (page === 'overview') renderOverviewPage();
    if (page === 'marketplace') renderMarketplacePage();
  });
})();
