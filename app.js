/**
 * Nursing Care Plan Builder — app.js
 *
 * Three responsibilities:
 *   1. Show / hide the example care plan (toggle button + ARIA)
 *   2. Add / remove nursing intervention blocks dynamically
 *   3. Generate and display a read-only care plan summary
 *
 * No frameworks, no external dependencies.
 */

/* ── 1. EXAMPLE CARE PLAN TOGGLE ─────────────────────────────── */

const toggleBtn    = document.getElementById('toggle-example');
const examplePlan  = document.getElementById('example-plan');

toggleBtn.addEventListener('click', function () {
  const isCurrentlyHidden = examplePlan.hasAttribute('hidden');

  if (isCurrentlyHidden) {
    examplePlan.removeAttribute('hidden');
    toggleBtn.setAttribute('aria-expanded', 'true');
    toggleBtn.textContent = 'Hide example care plan';
    // Move focus to the example content so screen reader users hear it immediately
    examplePlan.querySelector('.example-card').setAttribute('tabindex', '-1');
    examplePlan.querySelector('.example-card').focus();
  } else {
    examplePlan.setAttribute('hidden', '');
    toggleBtn.setAttribute('aria-expanded', 'false');
    toggleBtn.textContent = 'Show example care plan';
    toggleBtn.focus();
  }
});


/* ── 2. NURSING INTERVENTIONS ─────────────────────────────────── */

const interventionsList = document.getElementById('interventions-list');
const addBtn            = document.getElementById('add-intervention');
let   interventionCount = 0;

/**
 * Creates a new intervention block and appends it to the list.
 * Each block contains:
 *   - A labelled textarea for the intervention
 *   - A labelled textarea for the rationale
 *   - A remove button (hidden when only one block remains)
 */
function addIntervention() {
  interventionCount += 1;
  const index = interventionCount;

  const block = document.createElement('div');
  block.className   = 'intervention-block';
  block.dataset.index = index;

  block.innerHTML = `
    <div class="intervention-header">
      <span class="intervention-title" id="int-title-${index}">Intervention ${index}</span>
      <button
        type="button"
        class="btn-remove"
        aria-label="Remove intervention ${index}"
        data-removes="${index}"
      >Remove</button>
    </div>

    <label for="int-action-${index}" class="field-label">
      What will you do?
      <span class="required" aria-label="required">*</span>
    </label>
    <p class="hint" id="hint-action-${index}">
      Describe the specific nursing action you will take — be clear and practical.
    </p>
    <textarea
      id="int-action-${index}"
      name="int-action-${index}"
      rows="4"
      aria-describedby="hint-action-${index}"
      aria-required="true"
      placeholder="e.g. Reposition the patient every two hours and document skin condition at each turn."
    ></textarea>

    <label for="int-rationale-${index}" class="field-label">
      Why are you doing this? (rationale)
      <span class="required" aria-label="required">*</span>
    </label>
    <p class="hint" id="hint-rationale-${index}">
      Explain the reason behind the intervention. Link to evidence, guidelines, or best practice where you can.
    </p>
    <textarea
      id="int-rationale-${index}"
      name="int-rationale-${index}"
      rows="4"
      aria-describedby="hint-rationale-${index}"
      aria-required="true"
      placeholder="e.g. Regular repositioning reduces sustained pressure on bony prominences, lowering the risk of pressure ulcer formation (NICE, 2014)."
    ></textarea>
  `;

  interventionsList.appendChild(block);

  // Wire up the remove button inside this new block
  block.querySelector('.btn-remove').addEventListener('click', function () {
    removeIntervention(block);
  });

  // Move keyboard focus to the new textarea
  block.querySelector('textarea').focus();

  updateRemoveButtons();
}

/**
 * Removes an intervention block and renumbers the remaining blocks.
 */
function removeIntervention(blockElement) {
  const previousBlock = blockElement.previousElementSibling;
  blockElement.remove();
  renumberInterventions();
  updateRemoveButtons();

  // Return focus to the previous block's first textarea, or the Add button
  if (previousBlock) {
    const prev = previousBlock.querySelector('textarea');
    if (prev) prev.focus();
  } else {
    addBtn.focus();
  }
}

/**
 * Recalculates display numbers after a removal so they stay sequential.
 */
function renumberInterventions() {
  const blocks = interventionsList.querySelectorAll('.intervention-block');
  blocks.forEach(function (block, i) {
    const n = i + 1;
    block.querySelector('.intervention-title').textContent = `Intervention ${n}`;
    const removeBtn = block.querySelector('.btn-remove');
    if (removeBtn) removeBtn.setAttribute('aria-label', `Remove intervention ${n}`);
  });
}

/**
 * Hides the remove button when there is only one intervention left,
 * so students cannot accidentally remove all entries.
 */
function updateRemoveButtons() {
  const blocks = interventionsList.querySelectorAll('.intervention-block');
  blocks.forEach(function (block) {
    const btn = block.querySelector('.btn-remove');
    if (btn) {
      btn.style.visibility = blocks.length === 1 ? 'hidden' : 'visible';
    }
  });
}

addBtn.addEventListener('click', function () {
  addIntervention();
});

// Start with one blank intervention ready for the student
addIntervention();


/* ── 3. GENERATE SUMMARY ─────────────────────────────────────── */

const generateBtn    = document.getElementById('generate-btn');
const clearBtn       = document.getElementById('clear-btn');
const editBtn        = document.getElementById('edit-btn');
const summarySection = document.getElementById('summary');
const summaryContent = document.getElementById('summary-content');
const formSection    = document.querySelector('.form-wrapper');

generateBtn.addEventListener('click', function () {
  if (!validateForm()) return;
  renderSummary();
  formSection.setAttribute('hidden', '');
  summarySection.removeAttribute('hidden');
  summarySection.focus();   // scrolls and announces to screen readers
  window.scrollTo({ top: summarySection.offsetTop - 24, behavior: 'smooth' });
});

/**
 * Basic validation — checks that required fields are not empty.
 * Uses native browser behaviour where possible; adds a visible message otherwise.
 * Returns true if the form is valid.
 */
function validateForm() {
  clearValidationMessages();
  let valid = true;

  const problem = document.getElementById('problem').value.trim();
  const goal    = document.getElementById('goal').value.trim();

  if (!problem) {
    showError('problem', 'Please describe the patient\'s problem or need before generating the summary.');
    valid = false;
  }

  if (!goal) {
    showError('goal', 'Please describe the goal or outcome before generating the summary.');
    valid = false;
  }

  const blocks = interventionsList.querySelectorAll('.intervention-block');
  blocks.forEach(function (block, i) {
    const actionInput    = block.querySelector('textarea[id^="int-action"]');
    const rationaleInput = block.querySelector('textarea[id^="int-rationale"]');
    const n = i + 1;

    if (!actionInput.value.trim()) {
      showError(actionInput.id, `Please describe what you will do for intervention ${n}.`);
      valid = false;
    }

    if (!rationaleInput.value.trim()) {
      showError(rationaleInput.id, `Please explain the rationale for intervention ${n}.`);
      valid = false;
    }
  });

  if (!valid) {
    // Move focus to the first error
    const firstError = document.querySelector('.validation-message');
    if (firstError) firstError.previousElementSibling.focus();
  }

  return valid;
}

function showError(fieldId, message) {
  const field = document.getElementById(fieldId);
  if (!field) return;
  field.setAttribute('aria-invalid', 'true');
  const msg = document.createElement('p');
  msg.className = 'validation-message';
  msg.setAttribute('role', 'alert');
  msg.textContent = message;
  msg.style.cssText = 'color:#c0392b; font-size:0.87rem; margin:0.3rem 0 0.5rem; font-weight:600;';
  field.insertAdjacentElement('afterend', msg);
}

function clearValidationMessages() {
  document.querySelectorAll('.validation-message').forEach(function (el) { el.remove(); });
  document.querySelectorAll('[aria-invalid]').forEach(function (el) {
    el.removeAttribute('aria-invalid');
  });
}

/**
 * Builds the read-only summary from current form values.
 */
function renderSummary() {
  const problem = document.getElementById('problem').value.trim();
  const goal    = document.getElementById('goal').value.trim();

  const blocks        = interventionsList.querySelectorAll('.intervention-block');
  const interventions = Array.from(blocks).map(function (block, i) {
    const action    = block.querySelector('textarea[id^="int-action"]').value.trim();
    const rationale = block.querySelector('textarea[id^="int-rationale"]').value.trim();
    return { number: i + 1, action, rationale };
  });

  // Build HTML string for the summary
  let html = '';

  html += `
    <div class="summary-field">
      <div class="summary-field-label">Patient problem / need</div>
      <p>${escapeHtml(problem)}</p>
    </div>
  `;

  html += `
    <div class="summary-field">
      <div class="summary-field-label">Goal / outcome</div>
      <p>${escapeHtml(goal)}</p>
    </div>
  `;

  html += `<div class="summary-field"><div class="summary-field-label">Nursing interventions</div>`;
  html += `<ul class="summary-interventions">`;

  interventions.forEach(function (int) {
    html += `
      <li class="summary-intervention">
        <div class="summary-int-num">Intervention ${int.number}</div>
        <div class="summary-int-pair">
          <strong>What:</strong>
          <p>${escapeHtml(int.action)}</p>
        </div>
        <div class="summary-int-pair">
          <strong>Rationale:</strong>
          <p>${escapeHtml(int.rationale)}</p>
        </div>
      </li>
    `;
  });

  html += `</ul></div>`;

  summaryContent.innerHTML = html;

  // Make the summary section focusable for programmatic focus
  summarySection.setAttribute('tabindex', '-1');
}

/**
 * Go back to the form from the summary view.
 */
function showFormFromSummary() {
  summarySection.setAttribute('hidden', '');
  formSection.removeAttribute('hidden');
  generateBtn.focus();
  window.scrollTo({ top: formSection.offsetTop - 24, behavior: 'smooth' });
}

editBtn.addEventListener('click', showFormFromSummary);

/**
 * Clear all form fields and start again.
 */
clearBtn.addEventListener('click', function () {
  if (!confirm('This will clear everything you have written. Are you sure you want to start again?')) {
    return;
  }
  document.getElementById('problem').value = '';
  document.getElementById('goal').value    = '';

  // Reset interventions to a single blank block
  interventionsList.innerHTML = '';
  interventionCount = 0;
  addIntervention();

  clearValidationMessages();
  document.getElementById('problem').focus();
});


/* ── UTILITY ──────────────────────────────────────────────────── */

/**
 * Safely escapes user-supplied text before inserting into innerHTML.
 * Prevents any accidental HTML injection from textarea content.
 */
function escapeHtml(text) {
  const div = document.createElement('div');
  div.appendChild(document.createTextNode(text));
  return div.innerHTML;
}
