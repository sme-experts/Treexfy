// TREEXFY Website Interactive Logic (Calculator, Navigation, Waitlist, Pitch Tabs, FAQs, Card Interactions)

const ASSET_PRESETS = {
  'pre-leased-commercial': {
    name: 'Pre-Leased Commercial (9% Rental + 12% Growth)',
    subtitle: 'Phase 1 Pilot Target • Kanpur–Lucknow–Unnao Corridor',
    rental: 9,
    growth: 12,
    downRental: 5.5,
    downGrowth: 4,
    badge: 'Phase 1 Pilot',
  },
  'up-retail-plaza': {
    name: 'UP Corridor Retail Unit (8.5% Rental + 14% Growth)',
    subtitle: 'Small Commercial Units • ₹50L – ₹2.5Cr Indicative Ticket',
    rental: 8.5,
    growth: 14,
    downRental: 5.0,
    downGrowth: 4.5,
    badge: 'High Footfall',
  },
  'warehousing-logistics': {
    name: 'Warehousing & Logistics (10.5% Rental + 15% Growth)',
    subtitle: 'Phase 2 Institutional Scale • Post-Pilot Expansion',
    rental: 10.5,
    growth: 15,
    downRental: 6.5,
    downGrowth: 5,
    badge: 'Phase 2 Scale',
  },
  'grade-a-corporate': {
    name: 'Grade-A Corporate Floor (11% Rental + 18% Growth)',
    subtitle: 'Phase 2 Institutional • ₹5Cr – ₹25Cr Indicative Ticket',
    rental: 11,
    growth: 18,
    downRental: 7,
    downGrowth: 6,
    badge: 'Institutional',
  },
};

const formatINR = (num) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(num));

document.addEventListener('DOMContentLoaded', () => {
  // 1. Sticky Navbar & Active Scroll-Spy
  const header = document.getElementById('site-header');
  const navLinks = Array.from(document.querySelectorAll('.nav-link[data-section]'));
  const mobileBtn = document.getElementById('mobile-menu-btn');
  const mobileDrawer = document.getElementById('mobile-drawer');

  if (mobileBtn && mobileDrawer) {
    mobileBtn.addEventListener('click', () => {
      const isOpen = mobileDrawer.classList.toggle('open');
      mobileBtn.setAttribute('aria-expanded', String(isOpen));
    });
    mobileDrawer.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => {
        mobileDrawer.classList.remove('open');
        mobileBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  const updateScrollSpy = () => {
    if (header) {
      header.classList.toggle('scrolled', window.scrollY > 18);
    }
    const scrollPos = window.scrollY + 140;
    let current = 'home';
    navLinks.forEach((link) => {
      const id = link.getAttribute('data-section');
      const sec = id ? document.getElementById(id) : null;
      if (sec && sec.offsetTop <= scrollPos) {
        current = id;
      }
    });
    navLinks.forEach((link) => {
      link.classList.toggle('active', link.getAttribute('data-section') === current);
    });
  };

  window.addEventListener('scroll', updateScrollSpy, { passive: true });
  updateScrollSpy();

  // 2. Scroll Reveal & Interactive Card Spotlight / Quick-View Modal
  const revealEls = Array.from(document.querySelectorAll('.reveal-up'));
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  const interactiveCards = Array.from(document.querySelectorAll('.interactive-card'));
  const modal = document.getElementById('card-modal');
  const cmTag = document.getElementById('cm-tag');
  const cmTitle = document.getElementById('cm-title');
  const cmDesc = document.getElementById('cm-desc');

  const openModal = (card) => {
    if (!modal || !card.dataset.modalTitle) return;
    if (cmTag) cmTag.textContent = card.dataset.modalTag || 'TREEXFY INSIGHT';
    if (cmTitle) cmTitle.textContent = card.dataset.modalTitle;
    if (cmDesc) cmDesc.textContent = card.dataset.modalDesc || '';
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
  };

  const closeModal = () => {
    if (!modal) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
  };

  if (modal) {
    modal.querySelectorAll('[data-close-modal]').forEach((el) => {
      el.addEventListener('click', closeModal);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.classList.contains('open')) {
        closeModal();
      }
    });
  }

  interactiveCards.forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
      card.style.setProperty('--my', `${e.clientY - rect.top}px`);
    });

    if (card.dataset.modalTitle) {
      card.addEventListener('click', (e) => {
        if (e.target.closest('a, button')) return;
        openModal(card);
      });
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openModal(card);
        }
      });
    }
  });

  // 3. Yield Calculator
  const investSlider = document.getElementById('calc-investment');
  const yearsSlider = document.getElementById('calc-years');
  const presetSelect = document.getElementById('calc-preset');
  const modeBaseBtn = document.getElementById('mode-base');
  const modeDownBtn = document.getElementById('mode-downside');
  const ticketChips = Array.from(document.querySelectorAll('.ticket-chip'));

  let stressMode = 'base';

  const recalc = () => {
    if (!investSlider || !yearsSlider || !presetSelect) return;
    const investment = Number(investSlider.value);
    const years = Number(yearsSlider.value);
    const preset = ASSET_PRESETS[presetSelect.value] || ASSET_PRESETS['pre-leased-commercial'];

    const rentalRate = stressMode === 'base' ? preset.rental : preset.downRental;
    const growthRate = stressMode === 'base' ? preset.growth : preset.downGrowth;

    const annualRental = investment * (rentalRate / 100);
    const cumulativeRental = annualRental * years;
    const lowCap = investment * Math.pow(1 + Math.max(0, growthRate - 1.5) / 100, years);
    const highCap = investment * Math.pow(1 + (growthRate + 1.5) / 100, years);

    document.getElementById('calc-investment-val').textContent = formatINR(investment);
    document.getElementById('calc-years-val').textContent = `${years} ${years === 1 ? 'Year' : 'Years'}`;
    document.getElementById('calc-preset-sub').textContent = preset.subtitle;
    document.getElementById('calc-preset-badge').textContent = preset.badge;
    document.getElementById('calc-rental-rate').textContent = `${rentalRate}% p.a.`;
    document.getElementById('calc-growth-rate').textContent = `${growthRate}% p.a.`;

    document.getElementById('res-invested').textContent = formatINR(investment);
    document.getElementById('res-sqft').textContent = `Target ~${Math.max(1, Math.round(investment / 1000))} sq. ft. equivalent`;
    document.getElementById('res-rental-total').textContent = formatINR(cumulativeRental);
    document.getElementById('res-rental-annual').textContent = `~${formatINR(annualRental)} / year (${rentalRate}% p.a.)`;
    document.getElementById('res-total-range').textContent = `${formatINR(lowCap + cumulativeRental)} – ${formatINR(highCap + cumulativeRental)}`;
    document.getElementById('res-years-label').textContent = `Projected Total Value (${years}Y)`;
    document.getElementById('res-mode-label').textContent =
      stressMode === 'base' ? 'Illustrative Target' : 'Conservative Stress Test';

    ticketChips.forEach((c) => {
      c.classList.toggle('active', Number(c.getAttribute('data-amt')) === investment);
    });

    // Update stacked bar chart
    const chartEl = document.getElementById('calc-chart');
    if (chartEl) {
      const series = [];
      for (let y = 1; y <= years; y++) {
        const cap = investment * Math.pow(1 + growthRate / 100, y);
        const rent = annualRental * y;
        series.push({ label: `Y${y}`, cap, rent, total: cap + rent });
      }
      const maxVal = series[series.length - 1]?.total || investment;
      chartEl.innerHTML = series
        .map((pt) => {
          const capPct = Math.max(10, (pt.cap / maxVal) * 100);
          const rentPct = Math.max(5, (pt.rent / maxVal) * 100);
          return `
            <div class="chart-col" title="${pt.label}: Asset ${formatINR(pt.cap)} + Rent ${formatINR(pt.rent)}">
              <div class="chart-stack">
                <div style="height:${rentPct}%;background:#fbbf24;"></div>
                <div style="height:${capPct}%;background:#10533c;"></div>
              </div>
              <span style="font-size:10px;font-weight:700;color:#64748b;">${pt.label}</span>
            </div>
          `;
        })
        .join('');
    }
  };

  if (investSlider) investSlider.addEventListener('input', recalc);
  if (yearsSlider) yearsSlider.addEventListener('input', recalc);
  if (presetSelect) presetSelect.addEventListener('change', recalc);

  ticketChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      if (investSlider) {
        investSlider.value = chip.getAttribute('data-amt');
        recalc();
      }
    });
  });

  if (modeBaseBtn && modeDownBtn) {
    modeBaseBtn.addEventListener('click', () => {
      stressMode = 'base';
      modeBaseBtn.classList.add('active');
      modeDownBtn.classList.remove('active');
      recalc();
    });
    modeDownBtn.addEventListener('click', () => {
      stressMode = 'downside';
      modeDownBtn.classList.add('active');
      modeBaseBtn.classList.remove('active');
      recalc();
    });
  }
  recalc();

  // 4. Priority Waitlist Form
  const waitlistForm = document.getElementById('waitlist-form');
  const waitlistSuccess = document.getElementById('waitlist-success');
  const roleBtns = Array.from(document.querySelectorAll('.role-toggle-btn'));
  const investorRole = waitlistForm?.elements.namedItem('investor_role');

  roleBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (investorRole) investorRole.value = btn.dataset.role || 'Retail Investor';
      roleBtns.forEach((b) => {
        b.classList.toggle('active', b === btn);
      });
    });
  });

  if (waitlistForm && waitlistSuccess) {
    const submitButton = waitlistForm.querySelector('button[type="submit"]');
    const errorMessage = document.getElementById('wl-error');

    waitlistForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (submitButton.disabled) return;

      const fields = new FormData(waitlistForm);
      const name = fields.get('name').trim();
      const phone = fields.get('phone').trim();
      if (!name || !phone) {
        errorMessage.textContent = 'Please enter your full name and mobile number.';
        errorMessage.hidden = false;
        return;
      }

      fields.set('name', name);
      fields.set('phone', phone);
      fields.set('email', fields.get('email').trim());
      const role = fields.get('investor_role');
      const ticket = fields.get('indicative_ticket');
      errorMessage.hidden = true;
      submitButton.disabled = true;
      const buttonText = submitButton.textContent;
      submitButton.textContent = 'Submitting…';

      try {
        const response = await fetch(waitlistForm.action, {
          method: 'POST',
          body: fields,
          headers: { Accept: 'application/json' },
        });
        if (!response.ok) throw new Error('Waitlist submission failed');
      } catch {
        errorMessage.textContent = 'We could not confirm your submission. Please try again.';
        errorMessage.hidden = false;
        return;
      } finally {
        submitButton.disabled = false;
        submitButton.textContent = buttonText;
      }

      document.getElementById('wl-confirm-text').textContent =
        `Thank you, ${name}. Your interest (${role}, ${ticket}) has been recorded for Treexfy's controlled pilot notifications.`;

      const whatsappMessage = `Hi Kuldeep, I just joined the Treexfy Priority Waitlist (${name}, ${role}, Ticket: ${ticket}).`;
      document.getElementById('wl-wa-link').href =
        `https://wa.me/918299393771?text=${encodeURIComponent(whatsappMessage)}`;

      waitlistForm.style.display = 'none';
      waitlistSuccess.style.display = 'block';
    });

    document.getElementById('wl-reset-btn')?.addEventListener('click', () => {
      waitlistForm.reset();
      roleBtns[0]?.click();
      waitlistForm.style.display = 'block';
      waitlistSuccess.style.display = 'none';
    });
  }

  // 5. Investor Deck Tabs
  const tabBtns = Array.from(document.querySelectorAll('.tab-btn[data-tab]'));
  const tabPanels = Array.from(document.querySelectorAll('.tab-panel[data-panel]'));

  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-tab');
      tabBtns.forEach((b) => b.classList.toggle('active', b === btn));
      tabPanels.forEach((p) => p.classList.toggle('active', p.getAttribute('data-panel') === target));
    });
  });

  // 6. FAQ Accordion
  const faqBtns = Array.from(document.querySelectorAll('.faq-toggle'));
  faqBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const body = btn.nextElementSibling;
      const isOpen = body.style.display === 'block';
      document.querySelectorAll('.faq-body').forEach((el) => (el.style.display = 'none'));
      body.style.display = isOpen ? 'none' : 'block';
    });
  });
});
