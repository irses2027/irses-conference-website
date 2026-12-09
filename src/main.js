import { conference } from "./data/conference.js?v=16";

/* ─── Helpers ──────────────────────────────────────────────────────────────── */
const text = (selector, value) => {
  const element = document.querySelector(selector);
  if (!element) return;
  element.textContent = value;
  if (value === "") element.hidden = true;
};

const html = (value = "") =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");

const attr = html;

const initials = (name) =>
  name
    .replace(/^(Prof\.|Dr\.)\s+/i, "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");

const currentPage = document.body.dataset.page || "index";

/* ─── Analytics Helper & Consent Notice ────────────────────────────────────── */
const CONSENT_STORAGE_KEY = "irses_cookie_consent";

const trackEvent = (eventName, params = {}) => {
  if (typeof window.gtag !== "function") return;
  window.gtag("event", eventName, {
    page_path: window.location.pathname,
    page_id: currentPage,
    ...params,
  });
};

const cookieBanner = document.querySelector("[data-cookie-banner]");
const cookieAcceptBtn = document.querySelector("[data-cookie-accept]");
const cookieDeclineBtn = document.querySelector("[data-cookie-decline]");
const cookieSettingsBtn = document.querySelector("[data-cookie-settings]");

const readConsent = () => {
  try {
    return window.localStorage.getItem(CONSENT_STORAGE_KEY);
  } catch {
    return null;
  }
};

const saveConsent = (status) => {
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, status);
  } catch {
    // Ignore storage errors in restricted browsing modes.
  }
  if (typeof window.gtag === "function") {
    window.gtag("consent", "update", {
      analytics_storage: status === "accepted" ? "granted" : "denied",
    });
  }
  if (cookieBanner) {
    cookieBanner.hidden = true;
  }
};

if (cookieBanner && !readConsent()) {
  cookieBanner.hidden = false;
}

cookieAcceptBtn?.addEventListener("click", () => {
  saveConsent("accepted");
  trackEvent("cookie_consent", { consent_status: "accepted" });
});

cookieDeclineBtn?.addEventListener("click", () => {
  saveConsent("declined");
});

cookieSettingsBtn?.addEventListener("click", () => {
  if (!cookieBanner) return;
  cookieBanner.hidden = false;
  cookieAcceptBtn?.focus();
});

/* ─── Text content ─────────────────────────────────────────────────────────── */
text("[data-event-label]", conference.label);
text("[data-event-dates]", conference.dates);
text("[data-event-venue]", conference.venue);
text("[data-event-description]", conference.description);
text("[data-event-purpose]", conference.purpose);
text("[data-venue-title]", conference.venueDetails.title);
text("[data-venue-description]", conference.venueDetails.description);
text("[data-footer-copy]", conference.footer);
text("[data-no-show-policy]", conference.registrationGuidelines.noShow);

/* ─── Logo strip ──────────────────────────────────────────────────────────── */
const logoMarkup = (logo) =>
  `<figure class="logo-card">
    <img src="${attr(logo.src)}" alt="${attr(logo.name)}" loading="lazy" />
  </figure>`;

const logos = document.querySelector("[data-logos]");
if (logos) {
  logos.innerHTML = conference.logos.map(logoMarkup).join("");
}

/* ─── Important Dates — vertical timeline ─────────────────────────────────── */
const dates = document.querySelector("[data-important-dates]");
if (dates) {
  const rows = conference.importantDates
    .map((item) => {
      const label = item.link
        ? `<a href="${attr(item.link)}" target="_blank" rel="noopener noreferrer">${html(item.label)}</a>`
        : html(item.label);
      const note = item.note ? `<span class="dates-note">${html(item.note)}</span>` : "";
      const value = item.oldDate
        ? `<s class="dates-old">${html(item.oldDate)}</s><mark class="dates-new">${html(item.date)}</mark>`
        : html(item.date);
      return `
      <tr${item.oldDate ? ' class="is-extended"' : ""}>
        <th scope="row">${label}${note}</th>
        <td>${value}</td>
      </tr>`;
    })
    .join("");
  dates.innerHTML = `
    <table class="dates-table">
      <thead><tr><th scope="col">Event</th><th scope="col">Date</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>`;
}

/* ─── Technical Tracks ─────────────────────────────────────────────────────── */
const tracks = document.querySelector("[data-tracks]");
if (tracks) {
  tracks.innerHTML = conference.tracks
    .map((track, index) => {
      const num = String(index + 1).padStart(2, "0");
      const tags = (track.audience || [])
        .map((tag) => `<span class="track-tag">${html(tag)}</span>`)
        .join("");
      const scopeItems = track.scope
        .map((item) => `<li>${html(item)}</li>`)
        .join("");

      return `
        <article class="track-card">
          <div class="track-card-header">
            <span class="track-pill-number">Track ${num}</span>
            <span class="track-pill-title">${html(track.title)}</span>
          </div>
          <div class="track-tags">${tags}</div>
          <div class="track-body">
            ${track.overview ? `<p>${html(track.overview)}</p>` : ""}
            <ul class="track-scope-list">${scopeItems}</ul>
          </div>
        </article>
      `;
    })
    .join("");
}

/* ─── Author guidelines ───────────────────────────────────────────────────── */
text("[data-author-eyebrow]", conference.authorGuidelines.eyebrow);
text("[data-author-title]", conference.authorGuidelines.title);
text("[data-author-intro]", conference.authorGuidelines.intro);

const authorActions = document.querySelector("[data-author-actions]");
if (authorActions) {
  authorActions.innerHTML = conference.authorGuidelines.actions
    .map(
      (action) => `
      <a class="authors-button ${action.style === "primary" ? "authors-button-primary" : "authors-button-secondary"}" href="${attr(action.href)}" target="_blank" rel="noopener">
        ${html(action.label)}
      </a>
    `,
    )
    .join("");
}

const authorEssentials = document.querySelector("[data-author-essentials]");
if (authorEssentials) {
  authorEssentials.innerHTML = conference.authorGuidelines.essentials
    .map(
      (item) => `
      <div>
        <dt>${html(item.label)}</dt>
        <dd>${html(item.value)}</dd>
      </div>
    `,
    )
    .join("");
}

const authorJumpNav = document.querySelector("[data-author-jump-nav]");
if (authorJumpNav) {
  authorJumpNav.innerHTML = conference.authorGuidelines.sections
    .map((section) => `<a href="#${attr(section.id)}">${html(section.title)}</a>`)
    .join("");
}

const authorListMarkup = (section) => {
  if (!section.items) return "";
  const tag = section.ordered ? "ol" : "ul";
  return `
    <${tag} class="${section.ordered ? "authors-step-list" : "authors-check-list"}">
      ${section.items.map((item) => `<li>${html(item)}</li>`).join("")}
    </${tag}>
  `;
};

const authorSpecsMarkup = (section) => {
  if (!section.specifications) return "";
  return `
    <div class="authors-spec-table" role="table" aria-label="${section.title}">
      ${section.specifications
      .map(
        (spec) => `
          <div class="authors-spec-row" role="row">
            <div role="cell">${html(spec.label)}</div>
            <strong role="cell">${html(spec.value)}</strong>
          </div>
        `,
      )
      .join("")}
    </div>
  `;
};

const authorSections = document.querySelector("[data-author-sections]");
if (authorSections) {
  authorSections.innerHTML = conference.authorGuidelines.sections
    .map(
      (section) => `
      <article class="authors-card ${section.specifications ? "authors-card-wide" : ""}" id="${attr(section.id)}">
        <span class="authors-card-label">${html(section.label)}</span>
        <h3>${html(section.title)}</h3>
        <p>${html(section.description)}</p>
        ${authorSpecsMarkup(section)}
        ${authorListMarkup(section)}
      </article>
    `,
    )
    .join("");
}

const authorCmt = document.querySelector("[data-author-cmt]");
if (authorCmt) {
  authorCmt.innerHTML = `
    <span>Microsoft CMT Acknowledgement</span>
    <p>${html(conference.authorGuidelines.cmtAcknowledgement)}</p>
  `;
}

/* ─── Committees ───────────────────────────────────────────────────────────── */
const slugify = (value = "") =>
  String(value)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const getTrackTitle = (trackLabel = "") => {
  const match = String(trackLabel).match(/\d+/);
  if (!match) return "";
  const idx = Number(match[0]) - 1;
  return conference.tracks?.[idx]?.title || "";
};

const memberMarkup = (member) => {
  const person = typeof member === "string" ? { name: member } : member;
  const media = person.image
    ? `<img src="${attr(person.image)}" alt="${attr(person.name)}" loading="lazy" /><span class="member-initials" hidden aria-hidden="true">${initials(person.name)}</span>`
    : `<span class="member-initials" aria-hidden="true">${initials(person.name)}</span>`;

  const infoLink = person.infoLink
    ? `<a class="committee-entry-link" href="${attr(person.infoLink)}" target="_blank" rel="noopener noreferrer" aria-label="View ${attr(person.name)}'s profile">Profile <span aria-hidden="true">&#8599;</span></a>`
    : "";
  const institute = person.institute
    ? `<span class="committee-entry-institute">${html(person.institute.trim())}</span>`
    : "";

  return `
    <li class="committee-entry">
      <div class="committee-entry-photo">${media}</div>
      <div class="committee-entry-info">
        <span class="committee-entry-name">${html(person.name)}</span>
        ${institute}
        ${infoLink}
      </div>
    </li>
  `;
};

const committeeCountLabel = (count) => `${count} ${count === 1 ? "member" : "members"}`;

const renderCommitteePanel = (group, { showCount = true } = {}) => `
  <section class="committee-panel" id="${attr(slugify(group.title))}">
    <div class="committee-panel-head">
      <h2 class="committee-panel-title">${html(group.title)}</h2>
      ${showCount ? `<span class="committee-panel-count">${committeeCountLabel(group.members.length)}</span>` : ""}
    </div>
    <ul class="committee-member-grid">
      ${group.members.map(memberMarkup).join("")}
    </ul>
  </section>
`;

const renderTpcPanel = (group) => {
  const trackKeys = [];
  group.members.forEach((m) => {
    if (m.track && !trackKeys.includes(m.track)) trackKeys.push(m.track);
  });

  const tracksHTML = trackKeys
    .map((trackKey) => {
      const members = group.members.filter((m) => m.track === trackKey);
      const trackTitle = getTrackTitle(trackKey);
      return `
        <div class="committee-track-row">
          <div class="committee-track-meta">
            <span class="committee-track-code">${html(trackKey)}</span>
            ${trackTitle ? `<p class="committee-track-name">${html(trackTitle)}</p>` : ""}
          </div>
          <ul class="committee-track-members">
            ${members.map(memberMarkup).join("")}
          </ul>
        </div>
      `;
    })
    .join("");

  return `
    <section class="committee-panel" id="${attr(slugify(group.title))}">
      <div class="committee-panel-head">
        <h2 class="committee-panel-title">${html(group.title)}</h2>
        <span class="committee-panel-count">${committeeCountLabel(group.members.length)}</span>
      </div>
      <div class="committee-track-list">${tracksHTML}</div>
    </section>
  `;
};

const committees = document.querySelector("[data-committees]");
const committeeFilter = document.querySelector("[data-committee-filter]");
const committeeCountEl = document.querySelector("[data-committee-count]");
const committeeEmptyEl = document.querySelector("[data-committee-empty]");

const matchesCommitteeMember = (member, groupTitle, query) => {
  if (!query) return true;
  const trackName = member.track ? getTrackTitle(member.track) : "";
  const searchable = [member.name, member.institute, member.track, trackName, groupTitle]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  return searchable.includes(query);
};

const renderCommittees = (query = "") => {
  if (!committees) return;
  const normalized = query.trim().toLowerCase();

  const filtered = conference.committees
    .map((group) => ({
      title: group.title,
      members: group.members.filter((m) => matchesCommitteeMember(m, group.title, normalized)),
    }))
    .filter((group) => group.members.length > 0);

  const memberCount = filtered.reduce((sum, g) => sum + g.members.length, 0);
  if (committeeCountEl) {
    committeeCountEl.textContent = `${committeeCountLabel(memberCount)} · ${filtered.length} ${filtered.length === 1 ? "committee" : "committees"}`;
  }

  if (!filtered.length) {
    committees.innerHTML = "";
    if (committeeEmptyEl) committeeEmptyEl.hidden = false;
    return;
  }
  if (committeeEmptyEl) committeeEmptyEl.hidden = true;

  const findGroup = (title) => filtered.find((g) => g.title === title);
  const parts = [];

  const chiefPatron = findGroup("Chief Patron");
  const patron = findGroup("Patron");
  const patronGroups = [chiefPatron, patron].filter(Boolean);
  if (patronGroups.length) {
    parts.push(`
      <div class="committee-pair-grid${patronGroups.length === 1 ? " is-single" : ""}">
        ${patronGroups.map((g) => renderCommitteePanel(g, { showCount: false })).join("")}
      </div>
    `);
  }

  const advisory = findGroup("Advisory Committee");
  if (advisory) parts.push(renderCommitteePanel(advisory));

  const general = findGroup("General Chairs");
  if (general) parts.push(renderCommitteePanel(general));

  const tpc = findGroup("TPC Chairs");
  if (tpc) parts.push(renderTpcPanel(tpc));

  const handled = new Set([
    "Chief Patron",
    "Patron",
    "Advisory Committee",
    "General Chairs",
    "TPC Chairs",
  ]);
  const remaining = filtered.filter((g) => !handled.has(g.title));

  if (remaining.length) {
    parts.push(`
      <div class="committee-table-panel">
        ${remaining
          .map(
            (group) => `
          <section class="committee-role-row" id="${attr(slugify(group.title))}">
            <div class="committee-role-meta">
              <h2 class="committee-panel-title">${html(group.title)}</h2>
              <span class="committee-panel-count">${committeeCountLabel(group.members.length)}</span>
            </div>
            <ul class="committee-member-grid">
              ${group.members.map(memberMarkup).join("")}
            </ul>
          </section>
        `,
          )
          .join("")}
      </div>
    `);
  }

  committees.innerHTML = parts.join("");
};

if (committees) {
  committees.addEventListener(
    "error",
    (event) => {
      const img = event.target;
      if (!(img instanceof HTMLImageElement)) return;
      img.hidden = true;
      const fallback = img.nextElementSibling;
      if (fallback) fallback.hidden = false;
    },
    true,
  );

  renderCommittees();
  committeeFilter?.addEventListener("input", (event) => {
    renderCommittees(event.target.value);
  });
}

/* ─── Sponsorship ─────────────────────────────────────────────────────────── */
const sponsorshipSummary = document.querySelector("[data-sponsorship-summary]");
if (sponsorshipSummary) {
  sponsorshipSummary.textContent = conference.sponsorship.intro[0];
}

/* ─── Travel Grant ────────────────────────────────────────────────────────── */
const travelGrantIntro = document.querySelector("[data-travel-grant-intro]");
if (travelGrantIntro) {
  travelGrantIntro.textContent = conference.travelGrant.intro;
}

const travelGrantCategories = document.querySelector("[data-travel-grant-categories]");
if (travelGrantCategories) {
  travelGrantCategories.innerHTML = conference.travelGrant.categories
    .map(
      (c) => `
      <article class="benefit-card">
        <div class="benefit-card-top"><h3>${html(c.audience)}</h3></div>
        <ul>${c.support.map((s) => `<li>${html(s)}</li>`).join("")}</ul>
      </article>`,
    )
    .join("");
}

const sponsorshipIntro = document.querySelector("[data-sponsorship-intro]");
if (sponsorshipIntro) {
  sponsorshipIntro.innerHTML = conference.sponsorship.intro
    .slice(1)
    .map((paragraph) => `<p>${paragraph}</p>`)
    .join("");
}

const sponsorshipPackages = document.querySelector("[data-sponsorship-packages]");
if (sponsorshipPackages) {
  sponsorshipPackages.innerHTML = `
    <div class="package-row package-head" role="row">
      <div role="columnheader">Sponsorship grade</div>
      <div role="columnheader">Amount of contribution</div>
    </div>
    ${conference.sponsorship.packages
      .map(
        (item) => `
        <div class="package-row" role="row">
          <div role="cell">${item.grade}</div>
          <strong role="cell">${item.amount}</strong>
        </div>
      `,
      )
      .join("")}
  `;
}

text("[data-sponsorship-tax-note]", conference.sponsorship.taxNote);

const sponsorshipBenefits = document.querySelector("[data-sponsorship-benefits]");
if (sponsorshipBenefits) {
  sponsorshipBenefits.innerHTML = conference.sponsorship.benefits
    .map(
      (benefit) => `
      <article class="benefit-card">
        <div class="benefit-card-top">
          <h3>${benefit.title}</h3>
          <span>${benefit.amount}</span>
        </div>
        <ul>
          ${benefit.details.map((item) => `<li>${item}</li>`).join("")}
        </ul>
      </article>
    `,
    )
    .join("");
}

const sponsorshipContact = document.querySelector("[data-sponsorship-contact]");
if (sponsorshipContact) {
  sponsorshipContact.innerHTML = `<strong>${conference.sponsorship.contact}</strong>`;
}

/* ─── Fellowship ──────────────────────────────────────────────────────────── */
text(
  "[data-travel-grants-description]",
  conference.fellowship.travelGrants.description,
);
text(
  "[data-travel-grants-instruction]",
  conference.fellowship.travelGrants.instruction,
);
text("[data-awards-description]", conference.fellowship.awards);

const travelGrantFields = document.querySelector("[data-travel-grant-fields]");
if (travelGrantFields) {
  travelGrantFields.innerHTML = conference.fellowship.travelGrants.fields
    .map((field) => `<li>${field}</li>`)
    .join("");
}

/* ─── Registration fees ────────────────────────────────────────────────────── */
const fees = document.querySelector("[data-registration-fees]");
const pricingCard = document.querySelector("[data-registration-pricing]");
const audienceLabel = document.querySelector("[data-registration-audience]");
const currencyButtons = document.querySelectorAll("[data-currency-toggle]");

const participantTypes = {
  inr: {
    label: "Indian Participant Fees",
    matcher: "indian participant",
  },
  usd: {
    label: "Foreign Participant Fees",
    matcher: "foreign participant",
  },
};

const feeGroups = [
  {
    title: "Regular",
    description: "Full conference registration for regular delegates.",
    isMatch: (category) => !category.includes("student"),
  },
  {
    title: "Students",
    description: "Reduced conference registration for enrolled students.",
    isMatch: (category) => category.includes("student"),
  },
];

const membershipOrder = [
  "IEEE Women Member",
  "IEEE Member",
  "Non-IEEE Women Member",
  "Non-IEEE Member",
];

let selectedCurrency = "inr";

const getRegistrationFee = (currency, group, membership) => {
  const participant = participantTypes[currency].matcher;

  return conference.registrationFees.find((fee) => {
    const category = fee.category.toLowerCase();
    return (
      fee.group === membership &&
      category.includes(participant) &&
      group.isMatch(category)
    );
  });
};

const renderRegistrationFees = () => {
  if (!fees) return;

  if (audienceLabel) {
    audienceLabel.textContent = participantTypes[selectedCurrency].label;
  }
  if (pricingCard) {
    pricingCard.dataset.currency = selectedCurrency;
  }

  fees.innerHTML = feeGroups
    .map((group, groupIndex) => {
      const rows = membershipOrder
        .map((membership) => {
          const fee = getRegistrationFee(selectedCurrency, group, membership);
          if (!fee) return "";

          return `
            <div class="pricing-row" role="row">
              <div class="pricing-membership" role="cell">${html(membership)}</div>
              <div class="pricing-price" role="cell" data-label="Early Bird (Before 15th Dec)">
                <span>Early Bird (Before 15th Dec)</span>
                <strong>${html(fee.earlyBird)}</strong>
              </div>
              <div class="pricing-price" role="cell" data-label="Late (After 15th Dec)">
                <span>Late (After 15th Dec)</span>
                <strong>${html(fee.late)}</strong>
              </div>
            </div>
          `;
        })
        .join("");

      return `
        <section class="pricing-group" role="rowgroup" aria-labelledby="fee-group-${groupIndex}">
          <div class="pricing-group-heading">
            <span aria-hidden="true">${String(groupIndex + 1).padStart(2, "0")}</span>
            <div>
              <h4 id="fee-group-${groupIndex}">${html(group.title)}</h4>
              <p>${html(group.description)}</p>
            </div>
          </div>
          <div class="pricing-row pricing-row-head" role="row">
            <div role="columnheader">Membership</div>
            <div role="columnheader">Early Bird (Before 15th Dec)</div>
            <div role="columnheader">Late (After 15th Dec)</div>
          </div>
          ${rows}
        </section>
      `;
    })
    .join("");
};

currencyButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const nextCurrency = button.dataset.currencyToggle;
    if (!nextCurrency || nextCurrency === selectedCurrency) return;

    const previousCurrency = selectedCurrency;
    selectedCurrency = nextCurrency;
    currencyButtons.forEach((item) => {
      item.setAttribute(
        "aria-pressed",
        String(item.dataset.currencyToggle === selectedCurrency),
      );
    });

    trackEvent("currency_toggle", {
      currency: nextCurrency,
      previous_currency: previousCurrency,
    });

    pricingCard?.classList.add("is-switching");
    window.setTimeout(() => {
      renderRegistrationFees();
      pricingCard?.classList.remove("is-switching");
    }, 120);
  });
});

renderRegistrationFees();

const feeNotesList = document.querySelector("[data-fee-notes]");
if (feeNotesList && conference.registrationFeeNotes?.length) {
  feeNotesList.innerHTML = conference.registrationFeeNotes
    .map((note) => `<li>${html(note)}</li>`)
    .join("");
}

const authorNotes = document.querySelector("[data-author-notes]");
if (authorNotes) {
  authorNotes.innerHTML = conference.registrationGuidelines.authors
    .map((item) => `<li>${html(item)}</li>`)
    .join("");
}

const attendeeNotes = document.querySelector("[data-attendee-notes]");
if (attendeeNotes) {
  attendeeNotes.innerHTML = conference.registrationGuidelines.attendees
    .map((item) => `<li>${html(item)}</li>`)
    .join("");
}

/* ─── Contact ──────────────────────────────────────────────────────────────── */
const contactIcons = {
  "Organising Secretary": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`,
  "Conference Email": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>`,
  "Phone": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>`,
  "Host Institute": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><rect x="4" y="2" width="16" height="20" rx="2" ry="2"/><path d="M9 22v-4h6v4"/><path d="M8 6h.01"/><path d="M16 6h.01"/><path d="M12 6h.01"/><path d="M12 10h.01"/><path d="M12 14h.01"/><path d="M16 10h.01"/><path d="M16 14h.01"/><path d="M8 10h.01"/><path d="M8 14h.01"/></svg>`,
  "Location": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>`,
};

const contact = document.querySelector("[data-contact]");
if (contact) {
  contact.innerHTML = conference.contact
    .map((item) => {
      const icon = contactIcons[item.label] || `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>`;
      const isEmail = item.label === "Conference Email";
      const valueHtml = isEmail
        ? `<strong><a href="mailto:${attr(item.value)}">${html(item.value)}</a></strong>`
        : `<strong>${html(item.value)}</strong>`;

      return `
      <article class="contact-card">
        <div class="contact-card-top">
          <div class="contact-card-icon" aria-hidden="true">${icon}</div>
          <span>${html(item.label)}</span>
        </div>
        <div class="contact-card-value">
          ${valueHtml}
        </div>
      </article>
    `;
    })
    .join("");
}

/* ─── Scroll progress + active nav ────────────────────────────────────────── */
const nav = document.querySelector("[data-nav]");
const menuButton = document.querySelector("[data-menu-button]");
const progressBar = document.getElementById("progress-bar");
const fabTop = document.getElementById("fab-top");

const updateScrollState = () => {
  const scrolled = window.scrollY;
  const total = document.documentElement.scrollHeight - window.innerHeight;

  if (progressBar) {
    progressBar.style.width = total > 0 ? `${(scrolled / total) * 100}%` : "0%";
  }

  fabTop?.classList.toggle("is-visible", scrolled > 400);
};

let scrollTicking = false;
window.addEventListener(
  "scroll",
  () => {
    if (scrollTicking) return;
    scrollTicking = true;
    window.requestAnimationFrame(() => {
      updateScrollState();
      updateActiveSection();
      scrollTicking = false;
    });
  },
  { passive: true },
);

fabTop?.addEventListener("click", () => {
  window.scrollTo({ top: 0 });
});

/* ─── Mobile menu ──────────────────────────────────────────────────────────── */
menuButton?.addEventListener("click", () => {
  const isOpen = nav.classList.toggle("is-open");
  menuButton.classList.toggle("is-open", isOpen);
  menuButton.setAttribute("aria-expanded", String(isOpen));
  menuButton.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
});

nav?.addEventListener("click", (event) => {
  if (event.target.matches("a")) {
    nav.classList.remove("is-open");
    menuButton.classList.remove("is-open");
    menuButton.setAttribute("aria-expanded", "false");
  }
});

/* ─── In-page search ──────────────────────────────────────────────────────── */
const searchForm = document.querySelector("[data-site-search]");
const searchInput = document.querySelector("[data-search-input]");
const searchResults = document.querySelector("[data-search-results]");

const searchSections = Array.from(document.querySelectorAll("main section[id]")).map(
  (section) => {
    const heading =
      section.dataset.searchTitle ||
      section.querySelector("h1, h2, h3")?.textContent?.trim() ||
      section.id;
    const body = section.textContent.replace(/\s+/g, " ").trim();

    return {
      id: section.id,
      title: heading,
      content: `${heading} ${body}`.toLowerCase(),
    };
  },
);

let searchTrackTimer = null;

const closeSearchResults = () => {
  if (!searchResults) return;
  searchResults.hidden = true;
  searchResults.innerHTML = "";
};

const goToSearchResult = (id) => {
  let section = document.getElementById(id);
  if (!section && committeeFilter?.value) {
    committeeFilter.value = "";
    renderCommittees("");
    section = document.getElementById(id);
  }
  if (!section) return;

  trackEvent("site_search", {
    search_term: searchInput?.value.trim() || "",
    selected_section: id,
  });

  section.scrollIntoView({ behavior: "smooth", block: "start" });
  closeSearchResults();
  searchInput.value = "";
  searchInput.blur();
};

const getSearchMatches = (query) => {
  const normalized = query.trim().toLowerCase();
  if (normalized.length < 2) return [];

  return searchSections
    .filter((section) => section.content.includes(normalized))
    .slice(0, 6);
};

const renderSearchResults = () => {
  if (!searchInput || !searchResults) return;

  const query = searchInput.value.trim();
  const matches = getSearchMatches(query);

  window.clearTimeout(searchTrackTimer);
  if (query.length >= 2) {
    searchTrackTimer = window.setTimeout(() => {
      trackEvent("site_search", {
        search_term: query,
        results_count: matches.length,
      });
    }, 700);
  }

  if (!matches.length) {
    searchResults.innerHTML = query.length >= 2
      ? `<p>No matching sections found.</p>`
      : "";
    searchResults.hidden = searchResults.innerHTML === "";
    return;
  }

  searchResults.innerHTML = matches
    .map(
      (match) => `
      <button type="button" data-search-result="${attr(match.id)}">
        <span>${html(match.title)}</span>
      </button>
    `,
    )
    .join("");
  searchResults.hidden = false;
};

searchInput?.addEventListener("input", renderSearchResults);

searchForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!searchForm.classList.contains("is-expanded")) {
    searchForm.classList.add("is-expanded");
    searchInput.focus();
    return;
  }
  const query = searchInput.value.trim();
  const matches = getSearchMatches(query);
  if (query.length >= 2) {
    trackEvent("site_search", {
      search_term: query,
      results_count: matches.length,
    });
  }
  const firstMatch = matches[0];
  if (firstMatch) goToSearchResult(firstMatch.id);
});

searchResults?.addEventListener("click", (event) => {
  const button = event.target.closest("[data-search-result]");
  if (!button) return;
  goToSearchResult(button.dataset.searchResult);
});

searchInput?.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeSearchResults();
    if (searchInput.value.trim() === "") {
      searchForm.classList.remove("is-expanded");
    }
    searchInput.blur();
  }
});

document.addEventListener("click", (event) => {
  if (!searchForm?.contains(event.target)) {
    closeSearchResults();
    if (searchInput?.value.trim() === "") {
      searchForm?.classList.remove("is-expanded");
    }
  }
});

/* ─── Delegated GA4 Conversion & Engagement Event Tracking ─────────────────── */
document.addEventListener("click", (event) => {
  const anchor = event.target.closest("a");
  if (!anchor) return;

  const href = anchor.getAttribute("href") || "";
  const linkText = anchor.textContent.replace(/\s+/g, " ").trim();
  const placement =
    anchor.closest("header")?.className ||
    anchor.closest("footer")?.className ||
    anchor.closest("section[id]")?.id ||
    "body";

  if (href.includes("edas.info")) {
    trackEvent("edas_submission_click", {
      link_url: href,
      link_text: linkText,
      placement,
    });
    return;
  }

  if (
    anchor.hasAttribute("download") ||
    href.includes("conference-template") ||
    href.includes("ieee.org/conferences/publishing/templates")
  ) {
    trackEvent("template_download", {
      file_name: href.split("/").pop() || href,
      link_url: href,
      link_text: linkText,
      placement,
    });
    return;
  }

  if (href.startsWith("mailto:")) {
    trackEvent("contact_click", {
      contact_method: "email",
      contact_value: href.replace(/^mailto:/, "").split("?")[0],
      placement,
    });
    return;
  }

  if (href.startsWith("tel:")) {
    trackEvent("contact_click", {
      contact_method: "phone",
      contact_value: href.replace(/^tel:/, ""),
      placement,
    });
    return;
  }

  if (
    /(?:^|\/)registration(?:\.html)?(?:$|[?#])/.test(href) ||
    anchor.hasAttribute("data-registration-link")
  ) {
    trackEvent("registration_click", {
      link_url: href,
      link_text: linkText,
      placement,
    });
  }
});

/* ─── Active nav link tracking ─────────────────────────────────────────────── */
const navItems = [
  "welcome",
  "announcements",
  "dates",
  "about",
  "scope",
  "call-for-papers",
  "tracks",
  "publication",
  "registration",
  "speakers",
  "committees",
  "sponsors",
  "venue",
  "downloads",
  "contact"
];

let activeSection = "";

const sections = navItems
  .map((id) => document.getElementById(id))
  .filter(Boolean);

const navLinks = document.querySelectorAll(".site-nav a[href^='#']");

const setActiveSection = (id) => {
  if (activeSection === id) return;

  activeSection = id;

  navLinks.forEach((link) => {
    const isActive = link.getAttribute("href") === `#${id}`;

    link.classList.toggle("is-active", isActive);
  });
};

const updateActiveSection = () => {
  const scrollPosition = window.scrollY + 180;

  sections.forEach((section) => {
    const top = section.offsetTop;
    const height = section.offsetHeight;

    if (
      scrollPosition >= top &&
      scrollPosition < top + height
    ) {
      setActiveSection(section.id);
    }
  });
};

updateActiveSection();
updateScrollState();

/* ─── Static homepage sections ─────────────────────────────────────────────── */
document.querySelectorAll(".reveal").forEach((item) => item.classList.add("is-visible"));
