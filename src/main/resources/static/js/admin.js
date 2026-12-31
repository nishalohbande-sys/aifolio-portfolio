/* ========== AIFolio Studio Dashboard Controller ========== */
const $ = id => document.getElementById(id);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[c]));

const TEMPLATES = [
  { id: 'midnight-purple', name: 'Midnight Purple', desc: 'Signature dark violet studio', bg: '#131120', c1: '#7c3aed', c2: '#c084fc' },
  { id: 'obsidian-blue', name: 'Obsidian Blue', desc: 'Crisp electric cyan & slate', bg: '#0f172a', c1: '#2563eb', c2: '#38bdf8' },
  { id: 'emerald-cyber', name: 'Emerald Cyber', desc: 'Modern neon emerald dark', bg: '#0d1f1b', c1: '#059669', c2: '#34d399' },
  { id: 'rose-noir', name: 'Rose Noir', desc: 'Editorial magenta & plum', bg: '#1d101b', c1: '#db2777', c2: '#f472b6' }
];
const BADGE_COLORS = ['#a855f7', '#38bdf8', '#22c55e', '#f43f5e', '#f59e0b', '#ec4899'];

const state = {
  profile: {},
  items: { experience: [], projects: [], skills: [], education: [], certificates: [] },
  modal: { section: null, id: null, badgeColor: '#a855f7' },
  dirty: false,
  dragId: null
};

function csrfHeaders() {
  const token = document.querySelector('meta[name="_csrf"]')?.content;
  const header = document.querySelector('meta[name="_csrf_header"]')?.content;
  return token && header ? { [header]: token } : {};
}

async function api(url, options = {}) {
  const headers = { ...(options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }), ...csrfHeaders(), ...(options.headers || {}) };
  const r = await fetch(url, { ...options, headers });
  if (!r.ok) {
    let msg = 'Request failed';
    try {
      const txt = await r.text();
      msg = txt ? (JSON.parse(txt).error || txt) : msg;
    } catch (_) {}
    throw new Error(msg);
  }
  return r.status === 204 ? null : r.json();
}

let toastTimer;
function showToast(msg, isError = false) {
  const t = $('toast');
  if (!t) return;
  t.textContent = msg;
  t.className = isError ? 'toast error' : 'toast';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.add('hidden'), 2800);
}

function setStatus(label, mode = 'saved') {
  const el = $('saveStatus');
  if (!el) return;
  el.textContent = label;
  el.className = 'draft-indicator' + (mode === 'dirty' ? ' dirty' : mode === 'saving' ? ' saving' : '');
  state.dirty = mode === 'dirty';
}

function postToPreview(payload) {
  const win = $('previewFrame')?.contentWindow;
  if (win) win.postMessage(payload, window.location.origin);
}

function reloadPreview() {
  postToPreview({ type: 'aifolio:reload' });
}

function setViewport(vp) {
  const stage = $('previewStage');
  $('vpDesktop').classList.toggle('active', vp === 'desktop');
  $('vpMobile').classList.toggle('active', vp === 'mobile');
  stage.classList.toggle('mobile', vp === 'mobile');
}

/* ---------- Tabs ---------- */
function switchTab(tab) {
  document.querySelectorAll('.nav-tab').forEach(btn => btn.classList.toggle('active', btn.dataset.tab === tab));
  ['dashboard', 'templates', 'settings'].forEach(t => $('tab-' + t).classList.toggle('hidden', t !== tab));
  $('leftPaneTitle').textContent = tab === 'dashboard' ? 'Editor' : tab === 'templates' ? 'Templates' : 'Settings';
  if (tab === 'templates') renderTemplates();
  if (tab === 'settings') renderSettings();
}

function toggleCard(id) {
  $(id)?.classList.toggle('collapsed');
}

/* ---------- Summary Rich Text Editor ---------- */
function sanitizeSummary(rawHtml) {
  const t = document.createElement('template');
  t.innerHTML = String(rawHtml || '');
  const ok = new Set(['B', 'STRONG', 'I', 'EM', 'U', 'BR', 'P', 'DIV', 'UL', 'OL', 'LI', 'CODE', 'A']);
  function walk(node) {
    if (node.nodeType === Node.TEXT_NODE) return esc(node.textContent);
    if (node.nodeType !== Node.ELEMENT_NODE) return '';
    const tag = node.tagName.toUpperCase();
    const inner = Array.from(node.childNodes).map(walk).join('');
    if (!ok.has(tag)) return inner;
    if (tag === 'BR') return '<br>';
    if (tag === 'A') {
      const href = String(node.getAttribute('href') || '').trim();
      if (/^(https?:\/\/|mailto:|#|\/)/i.test(href)) return `<a href="${esc(href)}" target="_blank" rel="noopener">${inner}</a>`;
      return inner;
    }
    return `<${tag.toLowerCase()}>${inner}</${tag.toLowerCase()}>`;
  }
  return Array.from(t.content.childNodes).map(walk).join('');
}

function formatSummary(cmd) {
  const editor = $('summaryEditor');
  editor.focus();
  if (cmd === 'createLink') {
    const url = prompt('Enter link URL (https://...):', 'https://');
    if (url && /^(https?:\/\/|mailto:)/i.test(url.trim())) {
      document.execCommand('createLink', false, url.trim());
    }
  } else if (cmd === 'insertCode') {
    const sel = window.getSelection();
    if (sel && sel.toString()) {
      document.execCommand('insertHTML', false, `<code>${esc(sel.toString())}</code>`);
    } else {
      document.execCommand('insertHTML', false, '<code>Java</code>');
    }
  } else {
    document.execCommand(cmd, false, null);
  }
  onSummaryInput();
}

let summarySaveTimer;
function onSummaryInput() {
  const editor = $('summaryEditor');
  const html = sanitizeSummary(editor.innerHTML);
  const plainLen = (editor.textContent || '').trim().length;
  $('summaryCount').textContent = `${plainLen} chars`;
  $('progSummary').style.width = Math.min(100, Math.max(15, Math.round(plainLen / 1.8))) + '%';
  state.profile.summary = html;
  setStatus('Unsaved draft', 'dirty');
  postToPreview({ type: 'aifolio:draftProfile', profile: state.profile });
  clearTimeout(summarySaveTimer);
  summarySaveTimer = setTimeout(() => persistProfileSilently(), 1200);
}

async function persistProfileSilently() {
  try {
    setStatus('Saving...', 'saving');
    state.profile = await api('/api/admin/profile', { method: 'PUT', body: JSON.stringify(state.profile) });
    setStatus('Saved', 'saved');
  } catch (e) {
    setStatus('Save error', 'dirty');
    showToast(e.message, true);
  }
}

/* ---------- Progress Indicators ---------- */
function updateProgressBars() {
  const exp = state.items.experience.length;
  const proj = state.items.projects.length;
  const sk = state.items.skills.length;
  const doneCount = [
    (state.profile.summary || '').trim().length > 10,
    exp > 0, proj > 0, sk > 0
  ].filter(Boolean).length;
  $('editorProgressLabel').textContent = `${doneCount} / 4 sections`;
  $('progProjects').style.width = Math.min(100, Math.max(15, proj * 25)) + '%';
  $('progSkills').style.width = Math.min(100, Math.max(15, sk * 10)) + '%';
}

/* ---------- Render Dashboard Lists ---------- */
function renderExperienceList() {
  const renderRows = (elId, list, section, icon) => {
    const el = $(elId);
    if (!el) return;
    if (!list.length) {
      el.innerHTML = `<p class="hint-text" style="padding:6px 2px">No ${section} items yet. Click + Add to create one.</p>`;
      return;
    }
    el.innerHTML = list.map(x => {
      const date = [x.startDate, x.endDate].filter(Boolean).join(' – ');
      const sub = [x.subtitle, date].filter(Boolean).join(' · ');
      return `
        <div class="exp-row" onclick="openItemModal('${section}', ${x.id})">
          <span class="exp-row-icon">${icon}</span>
          <div class="exp-row-main">
            <div class="exp-row-title">${esc(x.title)}</div>
            <div class="exp-row-sub">${esc(sub || x.description || 'Click to edit details')}</div>
          </div>
          <span class="exp-row-arrow">›</span>
        </div>`;
    }).join('');
  };

  renderRows('experienceList', state.items.experience, 'experience',
    '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/></svg>');
  renderRows('educationList', state.items.education, 'education',
    '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/></svg>');
  renderRows('certificatesList', state.items.certificates, 'certificates',
    '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89L17 22l-5-3-5 3 1.523-9.11"/></svg>');
}

function renderProjectsStrip() {
  const el = $('projectsStrip');
  const list = state.items.projects;
  if (!list.length) {
    el.innerHTML = `<p class="hint-text" style="padding:8px 2px">No projects yet. Click + Add to showcase your work.</p>`;
    return;
  }
  el.innerHTML = list.map(x => {
    const tag = String(x.tags || x.subtitle || 'Project').split(',')[0].trim();
    const dotColor = /^#[0-9a-f]{3,8}$/i.test(x.badgeColor || '') ? x.badgeColor : '#a855f7';
    return `
      <div class="proj-mini-card" onclick="openItemModal('projects', ${x.id})">
        <div class="proj-mini-title">${esc(x.title)}</div>
        <div class="proj-mini-desc">${esc(x.description || 'Add a short project overview.')}</div>
        <div class="proj-mini-foot">
          <span class="proj-tag-pill"><span class="proj-dot" style="background:${dotColor}"></span>${esc(tag)}</span>
          <button type="button" class="star-btn ${x.featured ? 'active' : ''}" title="Toggle featured"
            onclick="event.stopPropagation();toggleProjectStar(${x.id})">${x.featured ? '★' : '☆'}</button>
        </div>
      </div>`;
  }).join('');
}

async function toggleProjectStar(id) {
  try {
    const updated = await api(`/api/admin/items/${id}/featured`, { method: 'PATCH' });
    const idx = state.items.projects.findIndex(x => x.id === id);
    if (idx !== -1) state.items.projects[idx] = updated;
    renderProjectsStrip();
    reloadPreview();
  } catch (e) {
    showToast(e.message, true);
  }
}

/* ---------- Skills Drag-and-Drop ---------- */
function renderSkillsChips() {
  const el = $('skillsChipList');
  const list = state.items.skills;
  if (!list.length) {
    el.innerHTML = `<p class="hint-text">No skills yet — add your first tag below.</p>`;
    return;
  }
  el.innerHTML = list.map(x => `
    <span class="skill-drag-chip" draggable="true" data-id="${x.id}"
      ondragstart="onSkillDragStart(event, ${x.id})"
      ondragover="onSkillDragOver(event)"
      ondragleave="onSkillDragLeave(event)"
      ondrop="onSkillDrop(event, ${x.id})"
      ondragend="onSkillDragEnd(event)">
      <span>${esc(x.title)}</span>
      <button type="button" class="skill-del" aria-label="Remove ${esc(x.title)}" onclick="deleteSkill(${x.id})">×</button>
    </span>`).join('');
}

function onSkillDragStart(ev, id) {
  state.dragId = id;
  ev.currentTarget.classList.add('dragging');
  ev.dataTransfer.effectAllowed = 'move';
  ev.dataTransfer.setData('text/plain', String(id));
}
function onSkillDragOver(ev) {
  ev.preventDefault();
  ev.currentTarget.classList.add('drag-over');
}
function onSkillDragLeave(ev) {
  ev.currentTarget.classList.remove('drag-over');
}
function onSkillDragEnd(ev) {
  ev.currentTarget.classList.remove('dragging');
  document.querySelectorAll('.skill-drag-chip.drag-over').forEach(el => el.classList.remove('drag-over'));
}
async function onSkillDrop(ev, targetId) {
  ev.preventDefault();
  ev.currentTarget.classList.remove('drag-over');
  const fromId = state.dragId;
  if (!fromId || fromId === targetId) return;

  const list = [...state.items.skills];
  const fromIdx = list.findIndex(x => x.id === fromId);
  const toIdx = list.findIndex(x => x.id === targetId);
  if (fromIdx < 0 || toIdx < 0) return;

  const [moved] = list.splice(fromIdx, 1);
  list.splice(toIdx, 0, moved);
  state.items.skills = list;
  renderSkillsChips();

  try {
    state.items.skills = await api('/api/admin/items/skills/reorder', {
      method: 'PUT',
      body: JSON.stringify(list.map(x => x.id))
    });
    showToast('Skills order saved');
    reloadPreview();
  } catch (e) {
    showToast(e.message, true);
  }
}

async function addQuickSkill(ev) {
  ev.preventDefault();
  const inp = $('newSkillInput');
  const title = inp.value.trim();
  if (!title) return false;
  try {
    const created = await api('/api/admin/items/skills', {
      method: 'POST',
      body: JSON.stringify({ title, subtitle: 'Core Skill', displayOrder: state.items.skills.length })
    });
    state.items.skills.push(created);
    inp.value = '';
    renderSkillsChips();
    updateProgressBars();
    reloadPreview();
    showToast(`Added skill: ${title}`);
  } catch (e) {
    showToast(e.message, true);
  }
  return false;
}

async function deleteSkill(id) {
  try {
    await api(`/api/admin/items/${id}`, { method: 'DELETE' });
    state.items.skills = state.items.skills.filter(x => x.id !== id);
    renderSkillsChips();
    updateProgressBars();
    reloadPreview();
  } catch (e) {
    showToast(e.message, true);
  }
}

/* ---------- Item Modal CRUD ---------- */
function openItemModal(section, id = null) {
  const existing = id ? (state.items[section] || []).find(x => x.id === id) : null;
  const x = existing || { displayOrder: (state.items[section] || []).length, badgeColor: '#a855f7', featured: false };
  state.modal = { section, id: existing?.id || null, badgeColor: x.badgeColor || '#a855f7' };

  const label = section.charAt(0).toUpperCase() + section.slice(1).replace(/s$/, '');
  $('itemModalTitle').textContent = existing ? `Edit ${label}` : `Add ${label}`;
  $('modalDeleteBtn').classList.toggle('hidden', !existing);

  $('itemModalBody').innerHTML = `
    <div class="form-grid">
      <label class="field-label full-col">Title / Role / Name
        <input id="m_title" value="${esc(x.title || '')}" placeholder="e.g. Senior Product Designer">
      </label>
      <label class="field-label">Company / Subtitle / Issuer
        <input id="m_subtitle" value="${esc(x.subtitle || '')}" placeholder="e.g. AIFolio Labs · Remote">
      </label>
      <label class="field-label">Display Order
        <input id="m_displayOrder" type="number" value="${esc(x.displayOrder ?? 0)}">
      </label>
      <label class="field-label">Start Date / Year
        <input id="m_startDate" value="${esc(x.startDate || '')}" placeholder="e.g. Aug 2023">
      </label>
      <label class="field-label">End Date / Year
        <input id="m_endDate" value="${esc(x.endDate || '')}" placeholder="e.g. Present">
      </label>
      <label class="field-label full-col">Description
        <textarea id="m_description" placeholder="Highlight your impact, stack, and outcomes...">${esc(x.description || '')}</textarea>
      </label>
      <label class="field-label full-col">Tags (comma separated)
        <input id="m_tags" value="${esc(x.tags || '')}" placeholder="e.g. Java 21, Spring Boot, MySQL">
      </label>
      <label class="field-label">Primary Link URL
        <input id="m_linkUrl" value="${esc(x.linkUrl || '')}" placeholder="https://github.com/...">
      </label>
      <label class="field-label">Image URL
        <input id="m_imageUrl" value="${esc(x.imageUrl || '')}" placeholder="/uploads/... or https://...">
      </label>
      <label class="field-label full-col">Upload Image (optional)
        <input id="m_file" type="file" accept="image/*">
      </label>
      <div class="field-label full-col">Accent Dot Color
        <div class="color-swatches">
          ${BADGE_COLORS.map(c => `<button type="button" class="color-swatch-btn ${c === state.modal.badgeColor ? 'active' : ''}" style="background:${c}" onclick="pickModalColor('${c}', this)"></button>`).join('')}
        </div>
      </div>
    </div>
    <label class="check-row">
      <input id="m_featured" type="checkbox" ${x.featured ? 'checked' : ''}>
      Mark as featured item (shows highlighted ★)
    </label>`;

  $('itemModalBackdrop').classList.remove('hidden');
  setTimeout(() => $('m_title')?.focus(), 50);
}

function pickModalColor(color, btn) {
  state.modal.badgeColor = color;
  document.querySelectorAll('.color-swatch-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
}

function closeItemModal() {
  $('itemModalBackdrop').classList.add('hidden');
}

async function uploadImageFile(file) {
  const fd = new FormData();
  fd.append('file', file);
  const res = await api('/api/admin/upload', { method: 'POST', body: fd });
  return res.url;
}

async function saveModalItem() {
  const { section, id, badgeColor } = state.modal;
  const title = $('m_title').value.trim();
  if (!title) {
    showToast('Please enter a title.', true);
    return;
  }
  const btn = $('modalSaveBtn');
  btn.disabled = true;
  try {
    let imageUrl = $('m_imageUrl').value.trim();
    const file = $('m_file')?.files?.[0];
    if (file) imageUrl = await uploadImageFile(file);

    const payload = {
      title,
      subtitle: $('m_subtitle').value.trim(),
      startDate: $('m_startDate').value.trim(),
      endDate: $('m_endDate').value.trim(),
      description: $('m_description').value.trim(),
      tags: $('m_tags').value.trim(),
      linkUrl: $('m_linkUrl').value.trim(),
      imageUrl,
      displayOrder: Number($('m_displayOrder').value || 0),
      featured: $('m_featured').checked,
      badgeColor
    };

    if (id) {
      await api(`/api/admin/items/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
    } else {
      await api(`/api/admin/items/${section}`, { method: 'POST', body: JSON.stringify(payload) });
    }
    state.items[section] = await api(`/api/admin/items/${section}`);
    renderAll();
    closeItemModal();
    reloadPreview();
    showToast(id ? 'Item updated' : 'Item added');
  } catch (e) {
    showToast(e.message, true);
  } finally {
    btn.disabled = false;
  }
}

async function deleteModalItem() {
  const { section, id } = state.modal;
  if (!id || !confirm('Delete this item permanently?')) return;
  try {
    await api(`/api/admin/items/${id}`, { method: 'DELETE' });
    state.items[section] = state.items[section].filter(x => x.id !== id);
    renderAll();
    closeItemModal();
    reloadPreview();
    showToast('Item deleted');
  } catch (e) {
    showToast(e.message, true);
  }
}

/* ---------- Templates Tab ---------- */
function renderTemplates() {
  const current = state.profile.template || 'midnight-purple';
  $('templateGrid').innerHTML = TEMPLATES.map(t => `
    <button type="button" class="template-card ${t.id === current ? 'active' : ''}" onclick="selectTemplate('${t.id}')">
      <div class="tpl-swatch" style="background:linear-gradient(145deg, ${t.bg}, #0a0a10)">
        <span class="tpl-dot" style="background:${t.c1}"></span>
        <span class="tpl-dot" style="background:${t.c2}"></span>
      </div>
      <div class="tpl-name">${esc(t.name)}</div>
      <div class="tpl-desc">${esc(t.desc)}</div>
    </button>`).join('');
}

async function selectTemplate(themeId) {
  state.profile.template = themeId;
  document.documentElement.setAttribute('data-theme', themeId);
  renderTemplates();
  postToPreview({ type: 'aifolio:draftTheme', theme: themeId });
  await persistProfileSilently();
  showToast('Theme updated');
}

/* ---------- Settings Tab ---------- */
function renderSettings() {
  const p = state.profile;
  const fallbackSvg = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='64' height='64'><rect width='64' height='64' fill='%23231a3d'/><circle cx='32' cy='25' r='11' fill='%23c4b5fd'/><path d='M12 64c0-13 9-22 20-22s20 9 20 22z' fill='%23a78bfa'/></svg>";
  $('settingsFormWrap').innerHTML = `
    <div class="photo-upload-row">
      <img id="s_photoThumb" class="photo-thumb" src="${esc(p.profileImage || fallbackSvg)}" alt="Profile preview" onerror="this.src='${fallbackSvg}'">
      <div style="flex:1">
        <div style="font-size:13px;font-weight:600;margin-bottom:4px">Profile Portrait</div>
        <input type="file" id="s_file" accept="image/*" style="font-size:12px;color:var(--text-2)" onchange="previewSelectedPhoto(this)">
      </div>
    </div>
    <div class="form-grid">
      <label class="field-label">Full Name<input id="s_fullName" value="${esc(p.fullName || '')}"></label>
      <label class="field-label">Headline / Role<input id="s_headline" value="${esc(p.headline || '')}"></label>
      <label class="field-label">Availability Badge<input id="s_availability" value="${esc(p.availability || '')}"></label>
      <label class="field-label">Location<input id="s_location" value="${esc(p.location || '')}"></label>
      <label class="field-label">Email<input id="s_email" value="${esc(p.email || '')}"></label>
      <label class="field-label">Phone<input id="s_phone" value="${esc(p.phone || '')}"></label>
      <label class="field-label">LinkedIn URL<input id="s_linkedinUrl" value="${esc(p.linkedinUrl || '')}"></label>
      <label class="field-label">GitHub URL<input id="s_githubUrl" value="${esc(p.githubUrl || '')}"></label>
      <label class="field-label">Hero Button Text<input id="s_ctaText" value="${esc(p.ctaText || 'See Portfolio')}"></label>
      <label class="field-label">Hero Button Link<input id="s_ctaUrl" value="${esc(p.ctaUrl || '#projects')}"></label>
      <label class="field-label full-col">Profile Photo URL<input id="s_profileImage" value="${esc(p.profileImage || '')}" placeholder="/uploads/... or https://..."></label>
      <label class="field-label full-col">Website URL<input id="s_websiteUrl" value="${esc(p.websiteUrl || '')}" placeholder="https://..."></label>
      <label class="field-label full-col">About Me<textarea id="s_about">${esc(p.about || '')}</textarea></label>
    </div>
    <div style="margin-top:16px;display:flex;gap:10px;align-items:center">
      <button type="button" class="btn-accent" onclick="saveSettings()">Save Profile Settings</button>
      <span class="hint-text">Also updates on Publish</span>
    </div>`;
}

function previewSelectedPhoto(inp) {
  const file = inp.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = e => { if ($('s_photoThumb')) $('s_photoThumb').src = e.target.result; };
  reader.readAsDataURL(file);
}

async function saveSettings() {
  try {
    let profileImage = $('s_profileImage').value.trim();
    const file = $('s_file')?.files?.[0];
    if (file) profileImage = await uploadImageFile(file);

    const updated = {
      ...state.profile,
      fullName: $('s_fullName').value.trim(),
      headline: $('s_headline').value.trim(),
      availability: $('s_availability').value.trim(),
      location: $('s_location').value.trim(),
      email: $('s_email').value.trim(),
      phone: $('s_phone').value.trim(),
      linkedinUrl: $('s_linkedinUrl').value.trim(),
      githubUrl: $('s_githubUrl').value.trim(),
      websiteUrl: $('s_websiteUrl').value.trim(),
      ctaText: $('s_ctaText').value.trim(),
      ctaUrl: $('s_ctaUrl').value.trim(),
      profileImage,
      about: $('s_about').value.trim()
    };

    state.profile = await api('/api/admin/profile', { method: 'PUT', body: JSON.stringify(updated) });
    if ($('s_profileImage')) $('s_profileImage').value = state.profile.profileImage || '';
    setStatus('Saved', 'saved');
    postToPreview({ type: 'aifolio:draftProfile', profile: state.profile });
    showToast('Profile settings saved');
  } catch (e) {
    showToast(e.message, true);
  }
}

/* ---------- Top Bar Actions ---------- */
function triggerDraftPreview() {
  postToPreview({ type: 'aifolio:draftProfile', profile: state.profile });
  showToast('Draft pushed to Live Preview');
}

async function publishPortfolio() {
  const btn = $('publishBtn');
  btn.disabled = true;
  try {
    setStatus('Publishing...', 'saving');
    if ($('s_fullName')) {
      state.profile.fullName = $('s_fullName').value.trim();
      state.profile.headline = $('s_headline').value.trim();
      state.profile.availability = $('s_availability').value.trim();
      state.profile.location = $('s_location').value.trim();
      state.profile.email = $('s_email').value.trim();
      state.profile.phone = $('s_phone').value.trim();
      state.profile.linkedinUrl = $('s_linkedinUrl').value.trim();
      state.profile.githubUrl = $('s_githubUrl').value.trim();
      state.profile.websiteUrl = $('s_websiteUrl').value.trim();
      state.profile.ctaText = $('s_ctaText').value.trim();
      state.profile.ctaUrl = $('s_ctaUrl').value.trim();
      state.profile.about = $('s_about').value.trim();
      state.profile.profileImage = $('s_profileImage').value.trim();
    }
    state.profile.summary = sanitizeSummary($('summaryEditor').innerHTML);
    const res = await api('/api/admin/publish', { method: 'POST', body: JSON.stringify(state.profile) });
    state.profile = res.profile;
    setStatus('Published', 'saved');
    reloadPreview();
    showToast('Portfolio published live!');
  } catch (e) {
    setStatus('Publish failed', 'dirty');
    showToast(e.message, true);
  } finally {
    btn.disabled = false;
  }
}

/* ---------- Help Modal ---------- */
function openHelpModal() { $('helpModalBackdrop').classList.remove('hidden'); }
function closeHelpModal() { $('helpModalBackdrop').classList.add('hidden'); }

/* ---------- Initial Load ---------- */
function renderAll() {
  renderExperienceList();
  renderProjectsStrip();
  renderSkillsChips();
  updateProgressBars();
}

async function bootstrap() {
  try {
    const [profile, experience, projects, skills, education, certificates] = await Promise.all([
      api('/api/public/profile'),
      api('/api/admin/items/experience'),
      api('/api/admin/items/projects'),
      api('/api/admin/items/skills'),
      api('/api/admin/items/education'),
      api('/api/admin/items/certificates')
    ]);
    state.profile = profile || {};
    state.items = { experience, projects, skills, education, certificates };

    document.documentElement.setAttribute('data-theme', state.profile.template || 'midnight-purple');
    $('summaryEditor').innerHTML = sanitizeSummary(state.profile.summary || '');
    const len = ($('summaryEditor').textContent || '').trim().length;
    $('summaryCount').textContent = `${len} chars`;
    $('progSummary').style.width = Math.min(100, Math.max(15, Math.round(len / 1.8))) + '%';

    renderAll();
    setStatus('Saved', 'saved');
  } catch (e) {
    showToast('Failed to load dashboard: ' + e.message, true);
  }
}

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    closeItemModal();
    closeHelpModal();
  }
});

bootstrap();
