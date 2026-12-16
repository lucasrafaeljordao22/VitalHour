/* ==========================================================================
   VitalHour — Home Dashboard Script (PT-PT)
   - Editable configuration & dynamic user name detection (ready for Lucas's Auth)
   - Dynamic medication schedule rendering & progress calculation
   - Clean, isolated button handlers for future expansion
   ========================================================================== */

/**
 * 1. EASY EDITABLE CONFIGURATION
 * Change DEFAULT_USER_NAME here anytime to update the greeting fallback.
 */
const APP_CONFIG = {
  DEFAULT_USER_NAME: "Maria",
  GREETING_PREFIX: "Bem-vindo,",
  SELECTED_DATE: "28 de Maio de 2024",
  NOTIFICATION_COUNT: 2
};

/**
 * 2. MEDICATION SCHEDULE DATA (Editable / Ready to load from Firebase later)
 * pillColor options: "blue", "yellow", "pink"
 * status options: "taken", "soon", "upcoming"
 */
const TODAY_MEDICATIONS = [
  {
    id: "med-1",
    time: "08:00",
    name: "Aspirina",
    dosage: "1 Comprimido",
    note: "Após o pequeno-almoço",
    pillColor: "blue",
    status: "taken",
    statusLabel: "Tomado"
  },
  {
    id: "med-2",
    time: "12:00",
    name: "Ómega 3",
    dosage: "1 Cápsula",
    note: "Após o almoço",
    pillColor: "yellow",
    status: "taken",
    statusLabel: "Tomado"
  },
  {
    id: "med-3",
    time: "14:00",
    name: "Vitamina D",
    dosage: "1 Comprimido",
    note: "Após o almoço",
    pillColor: "blue",
    status: "soon",
    statusLabel: "Em 1h 30m"
  },
  {
    id: "med-4",
    time: "20:00",
    name: "Atorvastatina",
    dosage: "1 Comprimido",
    note: "Após o jantar",
    pillColor: "pink",
    status: "upcoming",
    statusLabel: "Em breve"
  }
];

/**
 * 3. AUTOMATIC USER NAME DETECTION (Works with Firebase Auth + LocalStorage + Fallback)
 * Once Lucas's auth is merged, this automatically detects the logged-in user's name
 * without needing changes to home.html.
 */
function setDisplayedUserName(rawName) {
  const nameEl = document.getElementById("user-display-name");
  const prefixEl = document.getElementById("greeting-prefix");
  if (!nameEl) return;

  const cleanName = (rawName || "").trim() || APP_CONFIG.DEFAULT_USER_NAME;
  if (prefixEl) {
    prefixEl.textContent = APP_CONFIG.GREETING_PREFIX;
  }
  nameEl.textContent = cleanName;
}

function extractFirstName(userObj) {
  if (!userObj) return null;
  if (userObj.displayName) {
    return userObj.displayName.trim().split(" ")[0];
  }
  if (userObj.nome || userObj.name || userObj.username) {
    const val = userObj.nome || userObj.name || userObj.username;
    return String(val).trim().split(" ")[0];
  }
  if (userObj.email) {
    // Fallback to the part before '@' if no displayName was set in Firebase Auth
    const handle = userObj.email.split("@")[0];
    return handle.charAt(0).toUpperCase() + handle.slice(1);
  }
  return null;
}

function initUserNameDetection() {
  // Step A: Immediately render stored user name (if saved during login) or default fallback
  const savedName =
    localStorage.getItem("vitalhour_username") ||
    localStorage.getItem("userName") ||
    APP_CONFIG.DEFAULT_USER_NAME;
  setDisplayedUserName(savedName);

  // Step B: Automatically hook into Firebase Auth (Compat SDK) when Lucas's auth is loaded
  if (window.firebase && typeof window.firebase.auth === "function") {
    try {
      window.firebase.auth().onAuthStateChanged((user) => {
        if (user) {
          const detected = extractFirstName(user);
          if (detected) {
            localStorage.setItem("vitalhour_username", detected);
            setDisplayedUserName(detected);
          }
        }
      });
    } catch (err) {
      console.warn("Firebase Auth listener aguardando inicialização:", err);
    }
  }

  // Step C: Also allow Lucas's auth script to dispatch a custom event or call window.setVitalHourUser
  window.setVitalHourUser = function (userOrName) {
    const detected =
      typeof userOrName === "string" ? userOrName : extractFirstName(userOrName);
    if (detected) {
      localStorage.setItem("vitalhour_username", detected);
      setDisplayedUserName(detected);
    }
  };

  window.addEventListener("vitalhour:user-loaded", (event) => {
    window.setVitalHourUser(event.detail);
  });
}

/**
 * 4. INDEPENDENT PILL SVG GENERATOR
 */
function createPillSvg(colorVariant) {
  const palettes = {
    blue: { dark: "#1E88E5", light: "#64B5F6", top: "#E3F2FD" },
    yellow: { dark: "#F59E0B", light: "#FCD34D", top: "#FEF3C7" },
    pink: { dark: "#EC4899", light: "#F472B6", top: "#FCE7F3" }
  };
  const p = palettes[colorVariant] || palettes.blue;

  return `
    <svg width="28" height="28" viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <g transform="rotate(-45 18 18)">
        <path d="M6 18a6 6 0 0 1 6-6h6v12h-6a6 6 0 0 1-6-6z" fill="${p.dark}" />
        <path d="M18 12h6a6 6 0 0 1 0 12h-6V12z" fill="${p.top}" />
        <rect x="6" y="12" width="24" height="12" rx="6" stroke="${p.light}" stroke-width="0.9" />
        <path d="M10 15.5h13" stroke="#FFFFFF" stroke-opacity="0.7" stroke-width="1.6" stroke-linecap="round" />
      </g>
    </svg>
  `;
}

/**
 * 5. RENDER MEDICATION SCHEDULE & UPDATE PROGRESS CARD
 */
function renderMedicationSchedule() {
  const listContainer = document.getElementById("medication-schedule-list");
  if (!listContainer) return;

  listContainer.innerHTML = TODAY_MEDICATIONS.map((med) => {
    const isTaken = med.status === "taken";
    const statusClass =
      med.status === "taken"
        ? "status-taken"
        : med.status === "soon"
        ? "status-soon"
        : "status-upcoming";

    const statusIcon =
      med.status === "taken"
        ? `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`
        : med.status === "soon"
        ? `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"></circle><polyline points="12 7 12 12 15 14"></polyline></svg>`
        : "";

    return `
      <div class="med-row" data-med-id="${med.id}">
        <span class="med-time ${isTaken ? "is-taken" : ""}">${med.time}</span>

        <button
          type="button"
          class="med-timeline-node ${isTaken ? "is-taken" : ""}"
          data-action="toggle-taken"
          data-med-id="${med.id}"
          aria-label="Marcar ${med.name} como ${isTaken ? "não tomado" : "tomado"}"
        >
          ${
            isTaken
              ? `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`
              : ""
          }
        </button>

        <div class="med-pill-box">
          ${createPillSvg(med.pillColor)}
        </div>

        <div class="med-info-col">
          <div class="med-name">${med.name}</div>
          <div class="med-dosage">${med.dosage}</div>
          <div class="med-note">${med.note}</div>
        </div>

        <button
          type="button"
          class="med-status-btn ${statusClass}"
          data-action="toggle-taken"
          data-med-id="${med.id}"
        >
          ${statusIcon}
          <span>${med.statusLabel}</span>
        </button>

        <button
          type="button"
          class="med-chevron-btn"
          data-action="open-details"
          data-med-id="${med.id}"
          aria-label="Ver detalhes de ${med.name}"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="9 18 15 12 9 6"></polyline>
          </svg>
        </button>
      </div>
    `;
  }).join("");

  updateDailyProgressSummary();
}

function updateDailyProgressSummary() {
  const total = TODAY_MEDICATIONS.length;
  const takenCount = TODAY_MEDICATIONS.filter((m) => m.status === "taken").length;
  const percentage = total > 0 ? Math.round((takenCount / total) * 100) : 0;

  const pctEl = document.getElementById("progress-percentage");
  const subEl = document.getElementById("progress-subtext");
  const fillEl = document.getElementById("progress-bar-fill");
  const trackEl = document.getElementById("progress-bar-track");

  if (pctEl) pctEl.textContent = `${percentage}%`;
  if (subEl) subEl.textContent = `${takenCount} de ${total} medicamentos tomados`;
  if (fillEl) fillEl.style.width = `${percentage}%`;
  if (trackEl) trackEl.setAttribute("aria-valuenow", String(percentage));

  // Update "Próximo medicamento" card with the first non-taken medication
  const nextMed = TODAY_MEDICATIONS.find((m) => m.status !== "taken") || TODAY_MEDICATIONS[0];
  if (nextMed) {
    const timeEl = document.getElementById("next-med-time");
    const nameEl = document.getElementById("next-med-name");
    const dosageEl = document.getElementById("next-med-dosage");
    const noteEl = document.getElementById("next-med-note");

    if (timeEl) timeEl.textContent = nextMed.time;
    if (nameEl) nameEl.textContent = nextMed.name;
    if (dosageEl) dosageEl.textContent = nextMed.dosage;
    if (noteEl) noteEl.textContent = nextMed.note;
  }
}

/**
 * 6. PLACEHOLDER FEEDBACK HELPER & ISOLATED BUTTON HANDLERS
 */
let toastTimer = null;
function showPlaceholderFeedback(message) {
  const toast = document.getElementById("action-toast");
  if (!toast) return;

  toast.textContent = message;
  toast.classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove("visible");
  }, 2200);
}

function setupButtonHandlers() {
  // Header buttons
  document.getElementById("btn-menu")?.addEventListener("click", () => {
    showPlaceholderFeedback("Menu lateral (em breve)");
  });

  document.getElementById("btn-notifications")?.addEventListener("click", () => {
    showPlaceholderFeedback("Notificações (2 alertas pendentes)");
  });

  // Date selector button
  const dateTextEl = document.getElementById("selected-date-text");
  if (dateTextEl) dateTextEl.textContent = APP_CONFIG.SELECTED_DATE;

  document.getElementById("btn-date-selector")?.addEventListener("click", () => {
    showPlaceholderFeedback("Seleção de data (em breve)");
  });

  // Quick action buttons
  document.getElementById("btn-quick-add-med")?.addEventListener("click", () => {
    showPlaceholderFeedback("Abrir formulário: Adicionar Medicamento");
  });

  document.getElementById("btn-quick-ai-assistant")?.addEventListener("click", () => {
    showPlaceholderFeedback("Abrir Assistente de IA");
  });

  document.getElementById("btn-quick-caregiver")?.addEventListener("click", () => {
    showPlaceholderFeedback("Abrir área do Cuidador");
  });

  // Bottom HUD navigation
  document.getElementById("nav-btn-home")?.addEventListener("click", () => {
    window.location.href = "home.html";
  });

  document.getElementById("nav-btn-medications")?.addEventListener("click", () => {
    window.location.href = "medicamentos.html";
  });

  document.getElementById("nav-btn-add")?.addEventListener("click", () => {});

  document.getElementById("nav-btn-history")?.addEventListener("click", () => {
    window.location.href = "histórico.html";
  });

  document.getElementById("nav-btn-profile")?.addEventListener("click", () => {
    window.location.href = "perfil.html";
  });
  // Delegated interactions for medication schedule rows (toggle taken or open details)
  document.getElementById("medication-schedule-list")?.addEventListener("click", (event) => {
    const actionBtn = event.target.closest("[data-action]");
    if (!actionBtn) return;

    const action = actionBtn.getAttribute("data-action");
    const medId = actionBtn.getAttribute("data-med-id");
    const med = TODAY_MEDICATIONS.find((item) => item.id === medId);
    if (!med) return;

    if (action === "toggle-taken") {
      if (med.status === "taken") {
        med.status = "upcoming";
        med.statusLabel = "Em breve";
      } else {
        med.status = "taken";
        med.statusLabel = "Tomado";
      }
      renderMedicationSchedule();
      showPlaceholderFeedback(`${med.name}: ${med.statusLabel}`);
    } else if (action === "open-details") {
      showPlaceholderFeedback(`Detalhes: ${med.name} (${med.time})`);
    }
  });
}

/**
 * 7. INITIALIZE PAGE ON LOAD
 */
document.addEventListener("DOMContentLoaded", () => {
  initUserNameDetection();
  renderMedicationSchedule();
  setupButtonHandlers();
});