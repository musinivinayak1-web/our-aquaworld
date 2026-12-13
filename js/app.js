(function () {
  'use strict';

  const data = window.AQUAWORLD_DATA;
  const i18n = window.AQUAWORLD_I18N;

  // --- Toast Helper ---
  const toastEl = document.getElementById('toastEl');
  const toastMsg = document.getElementById('toastMsg');
  let toastTimer = null;

  function showToast(message) {
    toastMsg.textContent = message;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2800);
  }

  function copyText(text, successMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => showToast(successMsg),
        () => fallbackCopy(text, successMsg)
      );
    } else {
      fallbackCopy(text, successMsg);
    }
  }

  function fallbackCopy(text, successMsg) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast(successMsg);
    } catch (_) {
      showToast('Copy failed — please select manually');
    }
    document.body.removeChild(ta);
  }

  // --- Copy Email Buttons ---
  document.querySelectorAll('[data-copy-email]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const email = btn.getAttribute('data-copy-email');
      copyText(email, `Copied ${email}`);
    });
  });

  // --- Sticky Header & Mobile Drawer ---
  const siteHeader = document.getElementById('siteHeader');
  window.addEventListener('scroll', () => {
    siteHeader.classList.toggle('scrolled', window.scrollY > 12);
  }, { passive: true });

  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');
  mobileMenuBtn.addEventListener('click', () => {
    const isOpen = mobileDrawer.classList.toggle('open');
    mobileMenuBtn.setAttribute('aria-expanded', String(isOpen));
  });
  mobileDrawer.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      mobileDrawer.classList.remove('open');
      mobileMenuBtn.setAttribute('aria-expanded', 'false');
    });
  });

  // --- Bilingual Toggle (EN | తెలుగు) ---
  let currentLang = localStorage.getItem('aqw_lang') || 'en';
  const langButtons = document.querySelectorAll('.lang-btn');

  function applyLanguage(lang) {
    const dict = i18n[lang] || i18n.en;
    currentLang = lang;
    localStorage.setItem('aqw_lang', lang);
    document.documentElement.lang = lang === 'te' ? 'te' : 'en';

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (dict[key]) {
        el.textContent = dict[key];
      }
    });

    langButtons.forEach((btn) => {
      const active = btn.getAttribute('data-lang') === lang;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
  }

  langButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.getAttribute('data-lang');
      applyLanguage(next);
      showToast(next === 'te' ? 'భాష తెలుగుకు మార్చబడింది' : 'Language switched to English');
    });
  });
  applyLanguage(currentLang);

  // --- Interactive PCR & Biosecurity Lab Explorer ---
  const pcrTableBody = document.getElementById('pcrTableBody');
  pcrTableBody.innerHTML = data.pcrPathogens
    .map(
      (p) => `
      <tr>
        <td class="pcr-code mono">${p.code}</td>
        <td>${p.fullName}</td>
        <td>${p.assay}</td>
        <td class="mono">${p.ctValue}</td>
        <td><span class="status-neg"><span aria-hidden="true">&#10003;</span> ${p.threshold}</span></td>
      </tr>`
    )
    .join('');

  const tabBtns = document.querySelectorAll('.lab-tab-btn');
  const labPanels = document.querySelectorAll('.lab-panel');

  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-tab');
      tabBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });
      labPanels.forEach((panel) => {
        panel.classList.toggle('active', panel.id === `panel-${target}`);
      });
    });
  });

  // Lab Salinity Acclimation Planner
  const labSalinitySlider = document.getElementById('labSalinitySlider');
  const labSalinityVal = document.getElementById('labSalinityVal');
  const labSalinityOutput = document.getElementById('labSalinityOutput');

  function updateLabSalinity() {
    const targetPpt = Number(labSalinitySlider.value);
    labSalinityVal.textContent = `${targetPpt} ppt`;
    const baseHatcheryPpt = 28;
    const diff = Math.abs(baseHatcheryPpt - targetPpt);
    const hours = Math.max(4, Math.ceil(diff / 1.5));
    const rate = targetPpt < 10 ? '1.0–1.5 ppt / hr (Gradual Brackish Step-Down)' : '2.0 ppt / hr (Standard Isotonic Step)';
    labSalinityOutput.innerHTML = `
      <div><strong>Hatchery Base Salinity:</strong> <span class="mono">28 ppt</span> &rarr; <strong>Farm Target:</strong> <span class="mono">${targetPpt} ppt</span></div>
      <div style="margin-top:6px;"><strong>Acclimation Duration:</strong> <span class="mono">${hours} hrs</span> • <strong>Rate:</strong> ${rate}</div>
      <div style="margin-top:6px; color:#0D9488; font-weight:700;">Pre-acclimated in our nursery tanks before oxygen packing.</div>
    `;
  }
  labSalinitySlider.addEventListener('input', updateLabSalinity);
  updateLabSalinity();

  // --- Interactive Pond Stocking & Seed Requirement Calculator ---
  const pondAreaInput = document.getElementById('pondAreaInput');
  const unitButtons = document.querySelectorAll('[data-unit]');
  const intensityButtons = document.querySelectorAll('[data-intensity]');
  const calcSalinitySlider = document.getElementById('calcSalinitySlider');
  const calcSalinityDisplay = document.getElementById('calcSalinityDisplay');

  const areaSqmHint = document.getElementById('areaSqmHint');
  const intensityHint = document.getElementById('intensityHint');
  const calcSummaryBadge = document.getElementById('calcSummaryBadge');
  const outTotalSeeds = document.getElementById('outTotalSeeds');
  const outTotalLakhs = document.getElementById('outTotalLakhs');
  const outBufferSeeds = document.getElementById('outBufferSeeds');
  const outTotalWithBuffer = document.getElementById('outTotalWithBuffer');
  const outBoxes = document.getElementById('outBoxes');
  const outBiomass = document.getElementById('outBiomass');
  const outBiomassNote = document.getElementById('outBiomassNote');
  const outAcclimation = document.getElementById('outAcclimation');

  let calcState = {
    area: 2.5,
    unit: 'acres',
    intensity: 'intensive',
    salinity: 15,
    lastResult: null
  };

  function formatIndianNumber(num) {
    return Math.round(num).toLocaleString('en-IN');
  }

  function calculateStocking() {
    const rawArea = parseFloat(pondAreaInput.value);
    const area = Number.isFinite(rawArea) && rawArea > 0 ? Math.min(rawArea, 1000) : 0;
    const sqmPerUnit = calcState.unit === 'hectares' ? 10000 : 4046.8564;
    const totalSqm = area * sqmPerUnit;
    const profile = data.intensities[calcState.intensity];

    const baseSeeds = Math.round(totalSqm * profile.density);
    const bufferSeeds = Math.round(baseSeeds * 0.05);
    const totalDispatchSeeds = baseSeeds + bufferSeeds;
    const boxes = totalDispatchSeeds > 0 ? Math.ceil(totalDispatchSeeds / 25000) : 0;

    // Harvest biomass in metric tons (MT)
    const harvestKg = baseSeeds * profile.expectedSurvival * (profile.targetAbwGrams / 1000);
    const harvestMt = harvestKg / 1000;

    const acclimationHrs = Math.max(4, Math.ceil(Math.abs(28 - calcState.salinity) / 1.5));
    const unitLabel = calcState.unit === 'hectares' ? 'Ha' : 'Acres';

    areaSqmHint.textContent = `${area.toFixed(2)} ${unitLabel} = ${formatIndianNumber(totalSqm)} m² water area`;
    intensityHint.textContent = profile.note;
    calcSalinityDisplay.textContent = `${calcState.salinity} ppt`;
    calcSummaryBadge.textContent = `${area} ${unitLabel} • ${profile.density} PL/m² • ${calcState.salinity} ppt`;

    outTotalSeeds.textContent = `${formatIndianNumber(baseSeeds)} PL`;
    outTotalLakhs.textContent = `${(baseSeeds / 100000).toFixed(2)} Lakhs PL-10/12 (Base Requirement)`;
    outBufferSeeds.textContent = `+${formatIndianNumber(bufferSeeds)} PL`;
    outTotalWithBuffer.textContent = `Total Dispatch: ${formatIndianNumber(totalDispatchSeeds)} PL`;
    outBoxes.textContent = `${boxes} ${boxes === 1 ? 'Box' : 'Boxes'}`;
    outBiomass.textContent = `${harvestMt.toFixed(2)} MT`;
    outBiomassNote.textContent = `@ ${Math.round(profile.expectedSurvival * 100)}% survival & ${profile.targetAbwGrams}g ABW`;
    outAcclimation.textContent = `${acclimationHrs} Hours`;

    calcState.area = area;
    calcState.lastResult = {
      area,
      unitLabel,
      totalSqm: Math.round(totalSqm),
      intensityLabel: profile.label,
      density: profile.density,
      salinity: calcState.salinity,
      baseSeeds,
      bufferSeeds,
      totalDispatchSeeds,
      lakhs: (totalDispatchSeeds / 100000).toFixed(2),
      boxes,
      harvestMt: harvestMt.toFixed(2),
      acclimationHrs
    };
  }

  unitButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      calcState.unit = btn.getAttribute('data-unit');
      unitButtons.forEach((b) => b.classList.toggle('active', b === btn));
      calculateStocking();
    });
  });

  intensityButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      calcState.intensity = btn.getAttribute('data-intensity');
      intensityButtons.forEach((b) => b.classList.toggle('active', b === btn));
      calculateStocking();
    });
  });

  pondAreaInput.addEventListener('input', calculateStocking);
  calcSalinitySlider.addEventListener('input', () => {
    calcState.salinity = Number(calcSalinitySlider.value);
    calculateStocking();
  });

  calculateStocking();

  // Send This Estimate via Email -> Auto-populate Dispatch Form
  const sendEstimateBtn = document.getElementById('sendEstimateBtn');
  const seedQuantitySelect = document.getElementById('seedQuantity');
  const pondDetailsTextarea = document.getElementById('pondDetails');

  sendEstimateBtn.addEventListener('click', () => {
    const r = calcState.lastResult;
    if (!r || r.baseSeeds <= 0) {
      showToast('Please enter a valid pond area first.');
      return;
    }

    seedQuantitySelect.value = 'Custom Calculator Estimate';
    pondDetailsTextarea.value =
      `[STOCKING CALCULATOR ESTIMATE]\n` +
      `- Pond Area: ${r.area} ${r.unitLabel} (${formatIndianNumber(r.totalSqm)} m²)\n` +
      `- Culture Intensity: ${r.intensityLabel} (${r.density} PL/m²)\n` +
      `- Target Salinity: ${r.salinity} ppt (${r.acclimationHrs} hr pre-acclimation)\n` +
      `- Base Seed Required: ${formatIndianNumber(r.baseSeeds)} PL\n` +
      `- With +5% Buffer: ${formatIndianNumber(r.totalDispatchSeeds)} PL (${r.lakhs} Lakhs)\n` +
      `- Oxygenated Boxes: ${r.boxes} EPS Boxes\n` +
      `- Estimated Harvest Biomass: ${r.harvestMt} MT`;

    document.getElementById('dispatch').scrollIntoView({ behavior: 'smooth' });
    setTimeout(() => document.getElementById('farmerName').focus(), 550);
    showToast('Calculator estimate loaded into Email Dispatch Desk');
  });

  // --- Live Hatchery Batch Traceability Lookup ---
  const batchLookupInput = document.getElementById('batchLookupInput');
  const batchLookupBtn = document.getElementById('batchLookupBtn');
  const batchChipsContainer = document.getElementById('batchChips');
  const batchCertificateCard = document.getElementById('batchCertificateCard');
  const batchLookupError = document.getElementById('batchLookupError');

  function renderBatchCertificate(batch) {
    batchCertificateCard.innerHTML = `
      <div class="cert-header">
        <div>
          <span class="mono" style="font-size:0.74rem; color:var(--accent-ocean); font-weight:700;">VERIFIED SPF BATCH CERTIFICATE</span>
          <h3 class="mono" style="margin:4px 0 0; font-size:1.25rem;">#${batch.id}</h3>
        </div>
        <span class="status-neg">&#10003; PCR 100% NEGATIVE</span>
      </div>

      <div class="cert-grid">
        <div class="cert-item">
          <div class="k">Post-Larvae Stage</div>
          <div class="v">${batch.stage}</div>
        </div>
        <div class="cert-item">
          <div class="k">Broodstock Origin</div>
          <div class="v">${batch.broodstock}</div>
        </div>
        <div class="cert-item">
          <div class="k">PCR Lab Clearance Date</div>
          <div class="v mono">${batch.pcrDate}</div>
        </div>
        <div class="cert-item">
          <div class="k">Average Body Length</div>
          <div class="v mono">${batch.bodyLength}</div>
        </div>
        <div class="cert-item">
          <div class="k">Activity &amp; Vigor Score</div>
          <div class="v">${batch.activityScore}</div>
        </div>
        <div class="cert-item">
          <div class="k">Gut-to-Muscle Ratio</div>
          <div class="v mono">${batch.gutMuscleRatio}</div>
        </div>
        <div class="cert-item">
          <div class="k">Salinity Readiness</div>
          <div class="v mono">${batch.salinityReady}</div>
        </div>
        <div class="cert-item">
          <div class="k">Stress-Test Survival</div>
          <div class="v mono" style="color:#15803D;">${batch.stressSurvival}</div>
        </div>
      </div>

      <div style="margin-top:20px; padding-top:16px; border-top:1px solid var(--border-subtle); display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:wrap;">
        <span style="font-size:0.84rem; font-weight:700; color:var(--accent-teal);">${batch.dispatchStatus} • ${batch.availableQty}</span>
        <button type="button" class="btn btn-secondary btn-sm" id="reserveBatchBtn">Reserve This Batch</button>
      </div>
    `;

    document.getElementById('reserveBatchBtn').addEventListener('click', () => {
      const current = pondDetailsTextarea.value.trim();
      const batchNote = `Requesting reservation from Batch #${batch.id} (${batch.stage}, ${batch.salinityReady}).`;
      pondDetailsTextarea.value = current ? `${current}\n\n${batchNote}` : batchNote;
      document.getElementById('dispatch').scrollIntoView({ behavior: 'smooth' });
      showToast(`Batch #${batch.id} attached to inquiry`);
    });
  }

  function selectBatch(rawId) {
    const clean = rawId.trim().replace(/^#/, '').toUpperCase();
    const match = data.batches.find((b) => b.id.toUpperCase() === clean);
    if (!match) {
      batchLookupError.textContent = `Batch "${clean}" not found. Try active lots: ${data.batches.map((b) => '#' + b.id).join(', ')}.`;
      batchLookupError.style.display = 'block';
      return;
    }
    batchLookupError.style.display = 'none';
    batchLookupInput.value = match.id;
    renderBatchCertificate(match);
    document.querySelectorAll('.batch-chip').forEach((chip) => {
      chip.classList.toggle('active', chip.getAttribute('data-batch') === match.id);
    });
  }

  batchChipsContainer.innerHTML = data.batches
    .map((b, idx) => `<button type="button" class="batch-chip mono ${idx === 0 ? 'active' : ''}" data-batch="${b.id}">#${b.id}</button>`)
    .join('');

  batchChipsContainer.querySelectorAll('.batch-chip').forEach((chip) => {
    chip.addEventListener('click', () => selectBatch(chip.getAttribute('data-batch')));
  });

  batchLookupBtn.addEventListener('click', () => selectBatch(batchLookupInput.value));
  batchLookupInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      selectBatch(batchLookupInput.value);
    }
  });
  renderBatchCertificate(data.batches[0]);

  // --- Smart Email Fallback Form & Dispatch Ticket Confirmation Modal ---
  const dispatchForm = document.getElementById('dispatchForm');
  const ticketModal = document.getElementById('ticketModal');
  const closeModalBtn = document.getElementById('closeModalBtn');
  const ticketRefIdEl = document.getElementById('ticketRefId');
  const ticketPreviewText = document.getElementById('ticketPreviewText');
  const copyTicketBtn = document.getElementById('copyTicketBtn');
  const gmailWebLink = document.getElementById('gmailWebLink');
  const retryMailtoLink = document.getElementById('retryMailtoLink');
  const deliveryDateInput = document.getElementById('deliveryDate');

  // Default preferred delivery date to 3 days from today
  const defaultDate = new Date();
  defaultDate.setDate(defaultDate.getDate() + 3);
  deliveryDateInput.value = defaultDate.toISOString().split('T')[0];

  let lastFormattedBody = '';

  function openModal() {
    ticketModal.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    ticketModal.classList.remove('open');
    document.body.style.overflow = '';
  }

  closeModalBtn.addEventListener('click', closeModal);
  ticketModal.addEventListener('click', (e) => {
    if (e.target === ticketModal) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && ticketModal.classList.contains('open')) closeModal();
  });

  dispatchForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const farmerName = document.getElementById('farmerName').value.trim();
    const farmerPhone = document.getElementById('farmerPhone').value.trim();
    const farmerLocation = document.getElementById('farmerLocation').value.trim();
    const seedQuantity = document.getElementById('seedQuantity').value;
    const deliveryDate = deliveryDateInput.value || 'Flexible / Earliest Available';
    const pondDetails = pondDetailsTextarea.value.trim() || 'No additional notes provided.';

    if (!farmerName || !farmerPhone || !farmerLocation) {
      showToast('Please fill in Name, Mobile Number, and Location.');
      return;
    }

    const refNum = Math.floor(1000 + Math.random() * 9000);
    const refId = `#AQW-${refNum}`;
    const qtyForSubject =
      seedQuantity === 'Custom Calculator Estimate' && calcState.lastResult
        ? `${calcState.lastResult.lakhs} Lakhs`
        : seedQuantity;

    const subject = `[AQUAWORLD SEED INQUIRY] - ${farmerName} - ${qtyForSubject}`;
    const body =
      `OUR AQUAWORLD AQUACULTURE — SEED DISPATCH REQUEST (${refId})\n` +
      `========================================================\n` +
      `Farmer / Company : ${farmerName}\n` +
      `Mobile Number    : ${farmerPhone}\n` +
      `Location         : ${farmerLocation}\n` +
      `Seed Quantity    : ${qtyForSubject}\n` +
      `Preferred Date   : ${deliveryDate}\n` +
      `--------------------------------------------------------\n` +
      `Pond & Custom Details:\n${pondDetails}\n` +
      `========================================================\n` +
      `Leadership Escalation: Jaswanth & PURNA (+91 9010232073)\n` +
      `Official Dispatch Desk: ${data.company.email}`;

    lastFormattedBody = `Subject: ${subject}\nTo: ${data.company.email}\n\n${body}`;

    const encSubject = encodeURIComponent(subject);
    const encBody = encodeURIComponent(body);
    const mailtoUrl = `mailto:${data.company.email}?subject=${encSubject}&body=${encBody}`;
    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(data.company.email)}&su=${encSubject}&body=${encBody}`;

    ticketRefIdEl.textContent = `Reference ID: ${refId}`;
    ticketPreviewText.textContent = lastFormattedBody;
    gmailWebLink.href = gmailUrl;
    retryMailtoLink.href = mailtoUrl;

    openModal();

    // Trigger default mail app safely via hidden anchor click
    const tmpLink = document.createElement('a');
    tmpLink.href = mailtoUrl;
    tmpLink.style.display = 'none';
    document.body.appendChild(tmpLink);
    tmpLink.click();
    document.body.removeChild(tmpLink);
  });

  copyTicketBtn.addEventListener('click', () => {
    copyText(lastFormattedBody, 'Formatted dispatch ticket copied!');
  });

  // --- IntersectionObserver Scroll Reveal ---
  const reveals = document.querySelectorAll('.reveal:not(.visible)');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );
    reveals.forEach((el) => observer.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('visible'));
  }

  // Dynamic footer year
  const yearSpan = document.getElementById('yearSpan');
  if (yearSpan) yearSpan.textContent = String(new Date().getFullYear());
})();
