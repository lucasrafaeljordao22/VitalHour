// www/js/Medicamentos.js
// Core medication CRUD + rendering for VitalHour (isolated from Lucas's auth/login work)

const TEST_USER_ID = "test-user-tiago"; // Swap this for auth.currentUser.uid after merging Lucas's auth

function getDb() {
  if (!window.db) {
    throw new Error("Firestore (window.db) is not initialized. Check www/js/firebase.js load order.");
  }
  return window.db;
}

/**
 * Adds a new medication for a user.
 * @param {Object} med - { name, dosage, times: ["08:00", "20:00"], notes }
 * @param {string} userId
 */
async function addMedication(med, userId = TEST_USER_ID) {
  const db = getDb();

  const payload = {
    userId,
    name: String(med.name || "").trim(),
    dosage: String(med.dosage || "").trim(),
    times: Array.isArray(med.times) ? med.times : [],
    notes: String(med.notes || "").trim(),
    active: true,
    createdAt: new Date().toISOString()
  };

  if (!payload.name || !payload.dosage) {
    throw new Error("Medication name and dosage are required.");
  }

  const docRef = await db.collection("medications").add(payload);
  return { id: docRef.id, ...payload };
}

/**
 * Fetches all medications belonging to a user.
 * @param {string} userId
 */
async function getMedications(userId = TEST_USER_ID) {
  const db = getDb();

  const snapshot = await db
    .collection("medications")
    .where("userId", "==", userId)
    .get();

  const meds = [];
  snapshot.forEach((doc) => {
    meds.push({ id: doc.id, ...doc.data() });
  });

  // Sort newest first in JS so you don't need a composite Firestore index right away
  meds.sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
  return meds;
}

/**
 * Updates an existing medication by document ID.
 * @param {string} medId
 * @param {Object} updates
 */
async function updateMedication(medId, updates) {
  const db = getDb();
  if (!medId) throw new Error("Missing medication ID.");

  await db.collection("medications").doc(medId).update({
    ...updates,
    updatedAt: new Date().toISOString()
  });
}

/**
 * Deletes a medication by document ID.
 * @param {string} medId
 */
async function deleteMedication(medId) {
  const db = getDb();
  if (!medId) throw new Error("Missing medication ID.");

  await db.collection("medications").doc(medId).delete();
}

/**
 * Renders medication cards/items into a container element.
 * @param {Array} meds
 * @param {string} containerId
 */
function renderMedications(meds, containerId = "medications-list") {
  const container = document.getElementById(containerId);
  if (!container) return;

  if (!meds || meds.length === 0) {
    container.innerHTML = `<p class="empty-state">Nenhum medicamento adicionado ainda.</p>`;
    return;
  }

  container.innerHTML = meds
    .map((med) => {
      const timesText = med.times && med.times.length ? med.times.join(", ") : "Sem horário";
      return `
        <div class="med-card" data-id="${med.id}">
          <div class="med-info">
            <h3 class="med-name">${escapeHtml(med.name)}</h3>
            <p class="med-dosage"><strong>Dosagem:</strong> ${escapeHtml(med.dosage)}</p>
            <p class="med-times"><strong>Horários:</strong> ${escapeHtml(timesText)}</p>
            ${med.notes ? `<p class="med-notes"><strong>Notas:</strong> ${escapeHtml(med.notes)}</p>` : ""}
          </div>
          <div class="med-actions">
            <button type="button" class="btn-delete" data-delete-id="${med.id}">Remover</button>
          </div>
        </div>
      `;
    })
    .join("");
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text ?? "";
  return div.innerHTML;
}

// Expose helpers on window in case you call them from a test HTML or another script
window.MedicamentosAPI = {
  addMedication,
  getMedications,
  updateMedication,
  deleteMedication,
  renderMedications
};