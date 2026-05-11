/**
 * Nursing Care Plan Builder — app.js
 *
 * Three-step flow:
 *   Step 1 — Student enters name/date; reads patient scenario; selects problems
 *   Step 2 — For each problem: edit goal, select interventions, add rationale + evidence
 *   Step 3 — View and export the generated care plan as PDF
 */

/* ══════════════════════════════════════════════════════════════
   DATA
══════════════════════════════════════════════════════════════ */

const SCENARIO = {
  context:
    'Mrs Sarah Brennan is a 74-year-old woman admitted following a fall at home that ' +
    'resulted in a fractured right neck of femur. She has a history of type 2 diabetes, ' +
    'hypertension, and mild osteoporosis. She underwent a surgical hemiarthroplasty ' +
    '24 hours ago and is currently on the orthopaedic ward.',
  assessment: [
    'Pain: reports 6/10 at rest; increases significantly on movement',
    'Post-operative wound: 8 cm right hip incision; dressing intact but site appears warm',
    'Mobility: unwilling to mobilise due to pain; has not yet been out of bed',
    'Nutrition: poor appetite since admission; eating less than half of meals offered',
    'Fluid intake: approximately 600 ml in the last 12 hours',
    'Orientation: confused at times — oriented to person, not consistently to place or time',
    'Falls history: fell at home prior to admission; currently on opioid analgesia',
  ],
};

const PROBLEMS = [
  {
    id: 'acute_pain',
    label: 'Acute pain',
    description: 'The patient is reporting pain that affects their comfort, rest, and ability to take part in care or rehabilitation.',
    suggestedGoal:
      'Mrs Brennan will report a pain score of 3/10 or below at rest within 24 hours, allowing her to participate in physiotherapy sessions.',
    interventions: [
      { id: 'ap1', text: 'Assess pain using a validated scale (e.g. NRS 0–10) every 2–4 hours, and after any movement, procedure, or activity.' },
      { id: 'ap2', text: 'Administer prescribed analgesia at the correct time and dose; document the patient\'s pain score within one hour of administration.' },
      { id: 'ap3', text: 'Position the patient comfortably and support the affected area with pillows to reduce pressure and discomfort.' },
      { id: 'ap4', text: 'Offer non-pharmacological comfort measures, such as repositioning, relaxation techniques, or distraction, as appropriate.' },
      { id: 'ap5', text: 'Escalate uncontrolled or worsening pain promptly to the supervising nurse or medical team using SBAR communication.' },
    ],
  },
  {
    id: 'impaired_mobility',
    label: 'Impaired mobility',
    description: 'The patient has limited ability to move independently, which affects recovery and increases the risk of complications.',
    suggestedGoal:
      'Mrs Brennan will transfer from bed to chair with minimal assistance within 48 hours, supported by the physiotherapy team.',
    interventions: [
      { id: 'im1', text: 'Assist the patient to reposition at least every two hours; document position changes and any changes to skin condition.' },
      { id: 'im2', text: 'Encourage and support gentle active and passive limb exercises in bed to maintain circulation and joint range of motion.' },
      { id: 'im3', text: 'Refer to physiotherapy for a mobility assessment and an individualised exercise and rehabilitation plan.' },
      { id: 'im4', text: 'Ensure mobility aids (walking frame, call bell) are within reach and explain their safe use to the patient and family.' },
      { id: 'im5', text: 'Educate the patient and family about the importance of early mobilisation for recovery and complication prevention.' },
    ],
  },
  {
    id: 'pressure_injury',
    label: 'Risk of pressure injury',
    description: 'The patient is at risk of developing a pressure ulcer due to reduced mobility, poor nutrition, or altered sensation.',
    suggestedGoal:
      'Mrs Brennan will have no new areas of skin breakdown during her admission, as assessed at each repositioning.',
    interventions: [
      { id: 'pi1', text: 'Complete a validated pressure ulcer risk assessment (e.g. Waterlow scale) on admission and repeat daily or when condition changes.' },
      { id: 'pi2', text: 'Reposition the patient every two hours; inspect bony prominences at each turn and document skin condition accurately.' },
      { id: 'pi3', text: 'Apply a pressure-relieving mattress or overlay as indicated by the risk score and ward policy.' },
      { id: 'pi4', text: 'Keep skin clean, dry, and moisturised; address any incontinence promptly to prevent moisture damage.' },
      { id: 'pi5', text: 'Promote adequate nutrition and hydration to support tissue integrity and wound healing.' },
    ],
  },
  {
    id: 'nutritional_deficit',
    label: 'Nutritional deficit',
    description: 'The patient is at risk of, or experiencing, inadequate nutritional intake, which can impair recovery and wound healing.',
    suggestedGoal:
      'Mrs Brennan will eat at least 75% of meals offered and maintain her admission weight during her hospital stay.',
    interventions: [
      { id: 'nd1', text: 'Complete a nutritional risk assessment using the MUST tool on admission; re-screen weekly or when condition changes.' },
      { id: 'nd2', text: 'Assist the patient with meals as needed; provide appropriate positioning and adaptive equipment to support independence.' },
      { id: 'nd3', text: 'Record oral intake on a food and fluid chart at each meal; report poor intake to the dietitian or supervising nurse.' },
      { id: 'nd4', text: 'Refer to the dietitian for a full nutritional assessment and individualised plan if MUST score indicates risk.' },
      { id: 'nd5', text: 'Offer small, frequent snacks and preferred foods where possible; ensure meals are the right consistency for the patient.' },
    ],
  },
  {
    id: 'infection_risk',
    label: 'Infection risk / wound care',
    description: 'The patient has a surgical wound that requires careful monitoring and aseptic management to prevent infection.',
    suggestedGoal:
      'Mrs Brennan\'s wound will show no signs of infection throughout admission; wound edges will be approximating by day 5 post-operatively.',
    interventions: [
      { id: 'ir1', text: 'Perform hand hygiene before and after all patient contact and when handling wound dressings or invasive devices.' },
      { id: 'ir2', text: 'Carry out wound assessments and dressing changes using aseptic non-touch technique (ANTT) as per local policy.' },
      { id: 'ir3', text: 'Monitor the wound and surrounding tissue for signs of infection (erythema, warmth, oedema, purulent exudate, odour) and document findings.' },
      { id: 'ir4', text: 'Administer prescribed antibiotics at the correct time and dose; monitor and document therapeutic effects and any adverse reactions.' },
      { id: 'ir5', text: 'Educate the patient on wound care, hand hygiene, and signs of infection to look out for after discharge.' },
    ],
  },
  {
    id: 'falls_risk',
    label: 'Risk of falls',
    description: 'The patient is at increased risk of falling due to reduced mobility, confusion, pain, and current opioid analgesia.',
    suggestedGoal:
      'Mrs Brennan will not experience a fall during her admission; her falls risk will be re-assessed daily and the management plan updated accordingly.',
    interventions: [
      { id: 'fr1', text: 'Complete a falls risk assessment (e.g. STRATIFY tool) on admission; re-assess daily or following any change in condition.' },
      { id: 'fr2', text: 'Ensure the bed is at the lowest safe height with brakes applied and the call bell within reach at all times.' },
      { id: 'fr3', text: 'Keep the patient environment clear of hazards (trailing cables, clutter, wet floors) and ensure adequate lighting.' },
      { id: 'fr4', text: 'Ensure the patient wears well-fitting, non-slip footwear when mobilising.' },
      { id: 'fr5', text: 'Respond promptly to the call bell; educate the patient and family about falls prevention and the importance of asking for help.' },
    ],
  },
  {
    id: 'fluid_imbalance',
    label: 'Fluid imbalance',
    description: 'The patient\'s fluid intake is poor, placing her at risk of dehydration and electrolyte imbalance.',
    suggestedGoal:
      'Mrs Brennan will achieve a positive fluid balance and a minimum urine output of 0.5 ml/kg/hour over the next 24 hours.',
    interventions: [
      { id: 'fi1', text: 'Monitor and accurately document all fluid input (oral and IV) and output (urine, drains) on a fluid balance chart every shift.' },
      { id: 'fi2', text: 'Encourage oral fluids if appropriate; set a daily target in millilitres and offer preferred drinks to promote compliance.' },
      { id: 'fi3', text: 'Administer intravenous fluids as prescribed; monitor the IV site for signs of phlebitis, infiltration, or extravasation.' },
      { id: 'fi4', text: 'Weigh the patient daily at the same time on the same scales; report unexpected weight change to the supervising nurse.' },
      { id: 'fi5', text: 'Monitor for clinical signs of dehydration (dry mouth, reduced skin turgor, dark urine) and escalate promptly if present.' },
    ],
  },
  {
    id: 'anxiety',
    label: 'Anxiety and psychological distress',
    description: 'The patient is experiencing anxiety or distress that may affect her recovery, engagement with care, and overall wellbeing.',
    suggestedGoal:
      'Mrs Brennan will report feeling informed and supported throughout her admission; she will be able to express any concerns to the nursing team.',
    interventions: [
      { id: 'ax1', text: 'Introduce yourself clearly at the start of every interaction; explain all care, procedures, and observations before carrying them out.' },
      { id: 'ax2', text: 'Use active listening and therapeutic communication; give the patient time to express concerns and respond without judgement.' },
      { id: 'ax3', text: 'Provide clear, simple, jargon-free information about the patient\'s diagnosis, treatment plan, and expected recovery.' },
      { id: 'ax4', text: 'Involve the patient\'s family or carers in care and communication, with the patient\'s consent.' },
      { id: 'ax5', text: 'Refer to liaison mental health, psychology, or the hospital chaplaincy service if anxiety is persistent or significantly impacts wellbeing.' },
    ],
  },
];

/* ══════════════════════════════════════════════════════════════
   STATE
══════════════════════════════════════════════════════════════ */

const state = {
  step: 1,
  selectedProblemIds: new Set(),
  goals: {},       // { problemId: string }
  selected: {},    // { problemId: Set<interventionId> }
  rationales: {},  // { interventionId: { rationale: string, evidence: string } }
};

/* ══════════════════════════════════════════════════════════════
   INIT
══════════════════════════════════════════════════════════════ */

function init() {
  populateScenario();
  renderProblemCards();
  prefillDate();

  document.getElementById('btn-1-next').addEventListener('click', handleStep1Next);
  document.getElementById('btn-2-back').addEventListener('click', () => goToStep(1));
  document.getElementById('btn-2-generate').addEventListener('click', handleStep2Generate);
  document.getElementById('btn-3-back').addEventListener('click', () => goToStep(2));
  document.getElementById('btn-export').addEventListener('click', exportPDF);
  document.getElementById('btn-restart').addEventListener('click', startOver);
}

function prefillDate() {
  const el = document.getElementById('student-date');
  el.value = new Date().toISOString().split('T')[0];
}

/* ══════════════════════════════════════════════════════════════
   STEP NAVIGATION
══════════════════════════════════════════════════════════════ */

function goToStep(n) {
  // Hide current step, mark indicator complete
  const prevInd = document.getElementById(`step-ind-${state.step}`);
  prevInd.removeAttribute('aria-current');
  if (n > state.step) prevInd.classList.add('complete');

  document.getElementById(`step-${state.step}`).setAttribute('hidden', '');

  state.step = n;

  // Show new step, update indicator
  const newSection = document.getElementById(`step-${n}`);
  newSection.removeAttribute('hidden');
  const newInd = document.getElementById(`step-ind-${n}`);
  newInd.setAttribute('aria-current', 'step');
  newInd.classList.remove('complete');

  window.scrollTo({ top: 0, behavior: 'smooth' });

  // Move focus to the step heading (has tabindex="-1" in HTML)
  const heading = newSection.querySelector('h2[tabindex="-1"]');
  if (heading) heading.focus();
}

/* ══════════════════════════════════════════════════════════════
   SCENARIO
══════════════════════════════════════════════════════════════ */

function populateScenario() {
  document.getElementById('scenario-context').textContent = SCENARIO.context;
  const list = document.createElement('ul');
  list.className = 'scenario-findings-list';
  SCENARIO.assessment.forEach(item => {
    const li = document.createElement('li');
    li.textContent = item;
    list.appendChild(li);
  });
  document.getElementById('scenario-assessment').appendChild(list);
}

/* ══════════════════════════════════════════════════════════════
   STEP 1 — PROBLEM SELECTION
══════════════════════════════════════════════════════════════ */

function renderProblemCards() {
  const grid = document.getElementById('problem-grid');
  PROBLEMS.forEach(problem => {
    const card = document.createElement('div');
    card.className = 'problem-card';
    card.setAttribute('role', 'checkbox');
    card.setAttribute('aria-checked', 'false');
    card.setAttribute('tabindex', '0');
    card.dataset.id = problem.id;

    card.innerHTML = `
      <div class="problem-check" aria-hidden="true"></div>
      <div class="problem-card-body">
        <div class="problem-card-label">${problem.label}</div>
        <div class="problem-card-desc">${problem.description}</div>
      </div>
    `;

    card.addEventListener('click', () => toggleProblem(problem.id, card));
    card.addEventListener('keydown', e => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        toggleProblem(problem.id, card);
      }
    });

    grid.appendChild(card);
  });
}

function toggleProblem(id, card) {
  if (state.selectedProblemIds.has(id)) {
    state.selectedProblemIds.delete(id);
    card.classList.remove('selected');
    card.setAttribute('aria-checked', 'false');
  } else {
    state.selectedProblemIds.add(id);
    card.classList.add('selected');
    card.setAttribute('aria-checked', 'true');
  }
  document.getElementById('prob-error').hidden = true;
}

function handleStep1Next() {
  if (state.selectedProblemIds.size === 0) {
    const err = document.getElementById('prob-error');
    err.hidden = false;
    err.focus();
    return;
  }
  renderPlanningSection();
  goToStep(2);
}

/* ══════════════════════════════════════════════════════════════
   STEP 2 — PLANNING (goal + interventions + rationale)
══════════════════════════════════════════════════════════════ */

function renderPlanningSection() {
  const container = document.getElementById('planning-container');
  container.innerHTML = '';

  state.selectedProblemIds.forEach(id => {
    const problem = PROBLEMS.find(p => p.id === id);
    if (!problem) return;

    if (!state.selected[id]) state.selected[id] = new Set();
    if (state.goals[id] === undefined) state.goals[id] = problem.suggestedGoal;

    const section = document.createElement('div');
    section.className = 'planning-section';
    section.id = `plan-${id}`;

    section.innerHTML = `
      <h3 class="planning-section-heading">${problem.label}</h3>

      <div class="goal-group">
        <label for="goal-${id}" class="field-label">Goal / outcome</label>
        <p class="hint">We've suggested a goal — edit it to suit this patient. A good goal says who will achieve what, by when, and how you will know it has been met.</p>
        <textarea id="goal-${id}" rows="3">${escapeHtml(state.goals[id])}</textarea>
      </div>

      <p class="interventions-group-label" id="intlabel-${id}">
        Select the interventions you would carry out, then add your rationale and evidence for each.
      </p>
      <div class="interventions-checklist" role="group" aria-labelledby="intlabel-${id}">
        ${problem.interventions.map(int => buildInterventionItem(id, int)).join('')}
      </div>
    `;

    container.appendChild(section);

    // Save goal text back to state on edit
    section.querySelector(`#goal-${id}`).addEventListener('input', e => {
      state.goals[id] = e.target.value;
    });

    // Wire up each intervention checkbox
    problem.interventions.forEach(int => {
      const checkbox = section.querySelector(`#chk-${int.id}`);
      const panel    = section.querySelector(`#panel-${int.id}`);

      // Restore previous selection
      if (state.selected[id].has(int.id)) {
        checkbox.checked = true;
        panel.hidden = false;
      }

      checkbox.addEventListener('change', () => {
        if (checkbox.checked) {
          state.selected[id].add(int.id);
          panel.hidden = false;
          panel.querySelector('textarea').focus();
        } else {
          state.selected[id].delete(int.id);
          panel.hidden = true;
        }
        document.getElementById('plan-error').hidden = true;
      });

      // Restore and save rationale text
      const ratEl = panel.querySelector(`#rat-${int.id}`);
      const evEl  = panel.querySelector(`#ev-${int.id}`);

      if (state.rationales[int.id]) {
        ratEl.value = state.rationales[int.id].rationale || '';
        evEl.value  = state.rationales[int.id].evidence  || '';
      }

      ratEl.addEventListener('input', e => {
        if (!state.rationales[int.id]) state.rationales[int.id] = {};
        state.rationales[int.id].rationale = e.target.value;
      });
      evEl.addEventListener('input', e => {
        if (!state.rationales[int.id]) state.rationales[int.id] = {};
        state.rationales[int.id].evidence = e.target.value;
      });
    });
  });
}

function buildInterventionItem(problemId, int) {
  const checked = state.selected[problemId] && state.selected[problemId].has(int.id);
  const rat = (state.rationales[int.id] && state.rationales[int.id].rationale) || '';
  const ev  = (state.rationales[int.id] && state.rationales[int.id].evidence)  || '';

  return `
    <div class="intervention-item">
      <label class="intervention-label" for="chk-${int.id}">
        <input type="checkbox" class="intervention-checkbox" id="chk-${int.id}" ${checked ? 'checked' : ''} />
        <span class="intervention-text">${int.text}</span>
      </label>
      <div class="rationale-panel" id="panel-${int.id}" ${checked ? '' : 'hidden'}>
        <div class="rationale-fields">
          <div class="rationale-field">
            <label for="rat-${int.id}">Your rationale <span aria-label="required" style="color:var(--purple)">*</span></label>
            <textarea id="rat-${int.id}" rows="3"
              placeholder="Explain why you have chosen this intervention for this patient."
            >${escapeHtml(rat)}</textarea>
          </div>
          <div class="rationale-field">
            <label for="ev-${int.id}">Evidence / guidelines</label>
            <textarea id="ev-${int.id}" rows="3"
              placeholder="e.g. NICE (2020) recommends..."
            >${escapeHtml(ev)}</textarea>
          </div>
        </div>
      </div>
    </div>
  `;
}

/* ══════════════════════════════════════════════════════════════
   STEP 2 → STEP 3 (validation + generate)
══════════════════════════════════════════════════════════════ */

function handleStep2Generate() {
  // Flush DOM values into state before validating
  state.selectedProblemIds.forEach(id => {
    const goalEl = document.getElementById(`goal-${id}`);
    if (goalEl) state.goals[id] = goalEl.value;

    const problem = PROBLEMS.find(p => p.id === id);
    problem.interventions.forEach(int => {
      const ratEl = document.getElementById(`rat-${int.id}`);
      const evEl  = document.getElementById(`ev-${int.id}`);
      if (ratEl || evEl) {
        if (!state.rationales[int.id]) state.rationales[int.id] = {};
        if (ratEl) state.rationales[int.id].rationale = ratEl.value;
        if (evEl)  state.rationales[int.id].evidence  = evEl.value;
      }
    });
  });

  const errors = [];

  state.selectedProblemIds.forEach(id => {
    const problem = PROBLEMS.find(p => p.id === id);

    if (!(state.goals[id] || '').trim()) {
      errors.push(`Please add a goal for "${problem.label}".`);
    }

    if (!state.selected[id] || state.selected[id].size === 0) {
      errors.push(`Please select at least one intervention for "${problem.label}".`);
    }

    (state.selected[id] || new Set()).forEach(intId => {
      const int = problem.interventions.find(i => i.id === intId);
      const rat = (state.rationales[intId] || {}).rationale || '';
      if (!rat.trim()) {
        errors.push(`Please add a rationale for: "${int.text.slice(0, 55)}…"`);
      }
    });
  });

  const errEl = document.getElementById('plan-error');
  if (errors.length > 0) {
    errEl.textContent = errors[0];
    errEl.hidden = false;
    errEl.focus();
    return;
  }

  errEl.hidden = true;
  generateCarePlan();
  goToStep(3);
}

/* ══════════════════════════════════════════════════════════════
   CARE PLAN GENERATION
══════════════════════════════════════════════════════════════ */

function generateCarePlan() {
  const studentName  = (document.getElementById('student-name').value.trim()) || 'Not provided';
  const rawDate      = document.getElementById('student-date').value;
  const displayDate  = rawDate ? formatDate(rawDate) : 'Not provided';

  let html = '';

  html += `
    <div class="cp-doc">
      <div class="cp-doc-header">
        <div class="cp-doc-title">Nursing Care Plan</div>
        <div class="cp-doc-meta">
          <span><strong>Student:</strong> ${escapeHtml(studentName)}</span>
          <span><strong>Date:</strong> ${escapeHtml(displayDate)}</span>
        </div>
        <div class="cp-doc-disclaimer">Produced using the Nursing Care Plan Builder &mdash; for learning purposes only</div>
      </div>

      <div class="cp-scenario-block">
        <div class="cp-section-tag">Patient scenario</div>
        <p>${escapeHtml(SCENARIO.context)}</p>
        <ul class="cp-findings-list">
          ${SCENARIO.assessment.map(f => `<li>${escapeHtml(f)}</li>`).join('')}
        </ul>
      </div>
  `;

  let n = 1;
  state.selectedProblemIds.forEach(id => {
    const problem  = PROBLEMS.find(p => p.id === id);
    const goal     = state.goals[id] || '';
    const intIds   = [...(state.selected[id] || [])];

    html += `
      <div class="cp-problem-block">
        <div class="cp-problem-header">
          <span class="cp-problem-number">${n}</span>
          <span class="cp-problem-label">${escapeHtml(problem.label)}</span>
        </div>

        <div class="cp-goal-block">
          <div class="cp-field-tag">Goal / outcome</div>
          <p>${escapeHtml(goal)}</p>
        </div>

        <div class="cp-field-tag" style="margin-bottom:0.5rem">Nursing interventions, rationale and evidence</div>
        <div class="cp-interventions-list">
          ${intIds.map((intId, i) => {
            const int = problem.interventions.find(x => x.id === intId);
            const rat = state.rationales[intId] || {};
            return `
              <div class="cp-intervention-block">
                <div class="cp-int-num">Intervention ${i + 1}</div>
                <div class="cp-int-row"><strong>Intervention:</strong> ${escapeHtml(int.text)}</div>
                <div class="cp-int-row"><strong>Rationale:</strong> ${escapeHtml(rat.rationale || '')}</div>
                ${(rat.evidence || '').trim()
                  ? `<div class="cp-int-row"><strong>Evidence / guidelines:</strong> ${escapeHtml(rat.evidence)}</div>`
                  : ''}
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
    n++;
  });

  html += `</div>`; // close cp-doc

  document.getElementById('care-plan-output').innerHTML = html;
}

/* ══════════════════════════════════════════════════════════════
   PDF EXPORT
══════════════════════════════════════════════════════════════ */

function exportPDF() {
  window.print();
}

/* ══════════════════════════════════════════════════════════════
   START AGAIN
══════════════════════════════════════════════════════════════ */

function startOver() {
  if (!confirm('This will clear everything and return to Step 1. Are you sure?')) return;

  state.selectedProblemIds = new Set();
  state.goals     = {};
  state.selected  = {};
  state.rationales = {};

  // Reset problem card visuals
  document.querySelectorAll('.problem-card').forEach(card => {
    card.classList.remove('selected');
    card.setAttribute('aria-checked', 'false');
  });

  // Reset step indicators
  document.querySelectorAll('.step-item').forEach(el => el.classList.remove('complete'));

  document.getElementById('care-plan-output').innerHTML = '';
  document.getElementById('planning-container').innerHTML = '';

  goToStep(1);
  document.getElementById('student-name').focus();
}

/* ══════════════════════════════════════════════════════════════
   UTILITIES
══════════════════════════════════════════════════════════════ */

function escapeHtml(text) {
  const div = document.createElement('div');
  div.appendChild(document.createTextNode(String(text)));
  return div.innerHTML;
}

function formatDate(iso) {
  const d = new Date(iso + 'T00:00:00');
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
}

/* ── Kick off ─────────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', init);
