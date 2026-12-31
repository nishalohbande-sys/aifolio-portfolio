<%@ page contentType="text/html;charset=UTF-8" %><!DOCTYPE html>
<html lang="en" data-theme="midnight-purple">
<head>
<meta charset="UTF-8">
<meta name="_csrf" content="${_csrf.token}">
<meta name="_csrf_header" content="${_csrf.headerName}">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>AIFolio — Portfolio Builder Dashboard</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/css/site.css">
</head>
<body class="studio-body">

<!-- Top Navigation Bar -->
<header class="studio-top">
  <div class="studio-top-left">
    <a class="brand" href="/">
      <span class="ai-badge">AI</span>
      <span class="brand-text">AIFolio</span>
    </a>
    <nav class="studio-nav" role="tablist">
      <button type="button" class="nav-tab active" data-tab="dashboard" onclick="switchTab('dashboard')">Dashboard</button>
      <button type="button" class="nav-tab" data-tab="templates" onclick="switchTab('templates')">Templates</button>
      <button type="button" class="nav-tab" data-tab="settings" onclick="switchTab('settings')">Settings</button>
    </nav>
  </div>
  <div class="studio-top-right">
    <span class="draft-indicator" id="saveStatus">Saved</span>
    <button type="button" class="btn-outline" onclick="triggerDraftPreview()">Draft Preview</button>
    <a class="btn-outline" href="/" target="_blank" rel="noopener">Live Preview</a>
    <button type="button" class="btn-accent" id="publishBtn" onclick="publishPortfolio()">
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
      Publish
    </button>
    <form method="post" action="/admin/logout" class="logout-form">
      <input type="hidden" name="${_csrf.parameterName}" value="${_csrf.token}">
      <button type="submit" class="btn-icon-ghost" title="Logout" aria-label="Logout">
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
      </button>
    </form>
  </div>
</header>

<!-- Main Split-Screen Workspace -->
<main class="studio-grid">

  <!-- LEFT PANE: EDITOR -->
  <section class="studio-pane editor-pane">
    <div class="pane-header">
      <span class="pane-title" id="leftPaneTitle">Editor</span>
      <span class="pane-meta" id="editorProgressLabel">4 / 4 sections</span>
    </div>

    <div class="editor-scroll" id="tab-dashboard">

      <!-- 1. Summary Card -->
      <article class="ed-card" id="card-summary">
        <div class="ed-card-head">
          <div class="ed-head-left">
            <span class="ed-icon">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
            </span>
            <h3>Summary</h3>
          </div>
          <div class="ed-head-right">
            <div class="ed-progress"><span id="progSummary" style="width:78%"></span></div>
            <button type="button" class="ed-chevron" onclick="toggleCard('card-summary')" aria-label="Toggle Summary">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="18 15 12 9 6 15"/></svg>
            </button>
          </div>
        </div>
        <div class="ed-card-body">
          <div class="rte-toolbar" role="toolbar" aria-label="Formatting toolbar">
            <button type="button" class="rte-btn" onmousedown="event.preventDefault();formatSummary('bold')" title="Bold"><b>B</b></button>
            <button type="button" class="rte-btn" onmousedown="event.preventDefault();formatSummary('italic')" title="Italic"><i>I</i></button>
            <button type="button" class="rte-btn" onmousedown="event.preventDefault();formatSummary('underline')" title="Underline"><u>U</u></button>
            <span class="rte-sep"></span>
            <button type="button" class="rte-btn" onmousedown="event.preventDefault();formatSummary('createLink')" title="Insert link">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>
            </button>
            <button type="button" class="rte-btn" onmousedown="event.preventDefault();formatSummary('insertCode')" title="Inline code">&lt;/&gt;</button>
            <span class="rte-sep"></span>
            <button type="button" class="rte-btn" onmousedown="event.preventDefault();formatSummary('insertUnorderedList')" title="Bullet list">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/></svg>
            </button>
            <button type="button" class="rte-btn" onmousedown="event.preventDefault();formatSummary('insertOrderedList')" title="Numbered list">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="10" y1="6" x2="21" y2="6"/><line x1="10" y1="12" x2="21" y2="12"/><line x1="10" y1="18" x2="21" y2="18"/><text x="2" y="8" font-size="7" fill="currentColor" stroke="none">1</text><text x="2" y="14" font-size="7" fill="currentColor" stroke="none">2</text></svg>
            </button>
            <button type="button" class="rte-btn" onmousedown="event.preventDefault();formatSummary('removeFormat')" title="Clear formatting">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 7V4h16v3"/><path d="M9 20h6"/><path d="M12 4v16"/></svg>
            </button>
          </div>
          <div id="summaryEditor" class="rte-area" contenteditable="true" data-placeholder="Write a crisp summary introducing your work, role, and impact..." oninput="onSummaryInput()"></div>
          <div class="summary-foot">
            <span class="hint-text" id="summaryCount">0 chars</span>
            <button type="button" class="link-btn" onclick="switchTab('settings')">Edit Name, Photo &amp; Headline →</button>
          </div>
        </div>
      </article>

      <!-- 2. Experience Card -->
      <article class="ed-card" id="card-experience">
        <div class="ed-card-head">
          <div class="ed-head-left">
            <span class="ed-icon">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>
            </span>
            <h3>Experience</h3>
          </div>
          <div class="ed-head-right">
            <button type="button" class="btn-pill-dark" onclick="openItemModal('experience')">+ Add Position</button>
          </div>
        </div>
        <div class="ed-card-body">
          <div id="experienceList" class="exp-list"></div>
        </div>
      </article>

      <!-- 3. Projects Card -->
      <article class="ed-card" id="card-projects">
        <div class="ed-card-head">
          <div class="ed-head-left">
            <span class="ed-icon">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>
            </span>
            <h3>Projects</h3>
          </div>
          <div class="ed-head-right">
            <div class="ed-progress"><span id="progProjects" style="width:72%"></span></div>
            <button type="button" class="btn-pill-dark xs" onclick="openItemModal('projects')">+ Add</button>
            <button type="button" class="ed-chevron" onclick="toggleCard('card-projects')" aria-label="Toggle Projects">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="18 15 12 9 6 15"/></svg>
            </button>
          </div>
        </div>
        <div class="ed-card-body">
          <div id="projectsStrip" class="projects-strip"></div>
        </div>
      </article>

      <!-- 4. Skills Card -->
      <article class="ed-card" id="card-skills">
        <div class="ed-card-head">
          <div class="ed-head-left">
            <span class="ed-icon">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>
            </span>
            <h3>Skills</h3>
          </div>
          <div class="ed-head-right">
            <div class="ed-progress"><span id="progSkills" style="width:68%"></span></div>
            <button type="button" class="ed-chevron" onclick="toggleCard('card-skills')" aria-label="Toggle Skills">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="18 15 12 9 6 15"/></svg>
            </button>
          </div>
        </div>
        <div class="ed-card-body">
          <div class="skills-subhead">Drag-and-drop</div>
          <p class="hint-text">Drag and drop tags for skills to reorder them live.</p>
          <div id="skillsChipList" class="skills-chip-editor"></div>
          <form class="add-skill-row" onsubmit="return addQuickSkill(event)">
            <input id="newSkillInput" type="text" placeholder="Type a skill (e.g. Docker) and press Enter...">
            <button type="submit" class="btn-pill-dark">+ Add</button>
          </form>
        </div>
      </article>

      <!-- 5. Education Card (Collapsible) -->
      <article class="ed-card collapsed" id="card-education">
        <div class="ed-card-head">
          <div class="ed-head-left">
            <span class="ed-icon">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>
            </span>
            <h3>Education</h3>
          </div>
          <div class="ed-head-right">
            <button type="button" class="btn-pill-dark xs" onclick="openItemModal('education')">+ Add</button>
            <button type="button" class="ed-chevron" onclick="toggleCard('card-education')" aria-label="Toggle Education">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="18 15 12 9 6 15"/></svg>
            </button>
          </div>
        </div>
        <div class="ed-card-body">
          <div id="educationList" class="exp-list"></div>
        </div>
      </article>

      <!-- 6. Certificates Card (Collapsible) -->
      <article class="ed-card collapsed" id="card-certificates">
        <div class="ed-card-head">
          <div class="ed-head-left">
            <span class="ed-icon">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/></svg>
            </span>
            <h3>Certificates</h3>
          </div>
          <div class="ed-head-right">
            <button type="button" class="btn-pill-dark xs" onclick="openItemModal('certificates')">+ Add</button>
            <button type="button" class="ed-chevron" onclick="toggleCard('card-certificates')" aria-label="Toggle Certificates">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="18 15 12 9 6 15"/></svg>
            </button>
          </div>
        </div>
        <div class="ed-card-body">
          <div id="certificatesList" class="exp-list"></div>
        </div>
      </article>

    </div>

    <!-- TEMPLATES TAB -->
    <div class="editor-scroll hidden" id="tab-templates">
      <div class="ed-card">
        <div class="ed-card-head">
          <div class="ed-head-left">
            <span class="ed-icon">◈</span>
            <h3>Portfolio Themes</h3>
          </div>
        </div>
        <p class="hint-text" style="margin-bottom:14px">Pick a color theme for your public portfolio. Click to preview live, then hit Publish to save.</p>
        <div class="template-grid" id="templateGrid"></div>
      </div>
    </div>

    <!-- SETTINGS TAB -->
    <div class="editor-scroll hidden" id="tab-settings">
      <div class="ed-card">
        <div class="ed-card-head">
          <div class="ed-head-left">
            <span class="ed-icon">⚙</span>
            <h3>Profile &amp; Settings</h3>
          </div>
        </div>
        <div id="settingsFormWrap"></div>
      </div>
    </div>

  </section>

  <!-- RIGHT PANE: LIVE PREVIEW -->
  <section class="studio-pane preview-pane">
    <div class="pane-header">
      <span class="pane-title">Live Preview</span>
      <div class="preview-tools">
        <button type="button" class="tool-pill active" id="vpDesktop" onclick="setViewport('desktop')">Desktop</button>
        <button type="button" class="tool-pill" id="vpMobile" onclick="setViewport('mobile')">Mobile</button>
        <button type="button" class="btn-icon-ghost sm" onclick="reloadPreview()" title="Refresh preview" aria-label="Refresh preview">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>
        </button>
      </div>
    </div>
    <div class="preview-stage" id="previewStage">
      <iframe id="previewFrame" src="/portfolio" title="Live portfolio preview"></iframe>
    </div>
    <button type="button" class="help-fab" onclick="openHelpModal()">
      <span class="help-q">?</span> Help
    </button>
  </section>

</main>

<!-- Item Add/Edit Modal -->
<div class="modal-backdrop hidden" id="itemModalBackdrop" onclick="if(event.target===this)closeItemModal()">
  <div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="itemModalTitle">
    <div class="modal-head">
      <h3 id="itemModalTitle">Add Item</h3>
      <button type="button" class="btn-icon-ghost sm" onclick="closeItemModal()" aria-label="Close">✕</button>
    </div>
    <div class="modal-body" id="itemModalBody"></div>
    <div class="modal-foot">
      <button type="button" class="btn-danger-outline hidden" id="modalDeleteBtn" onclick="deleteModalItem()">Delete</button>
      <div class="modal-foot-right">
        <button type="button" class="btn-outline" onclick="closeItemModal()">Cancel</button>
        <button type="button" class="btn-accent" id="modalSaveBtn" onclick="saveModalItem()">Save Changes</button>
      </div>
    </div>
  </div>
</div>

<!-- Help Modal -->
<div class="modal-backdrop hidden" id="helpModalBackdrop" onclick="if(event.target===this)closeHelpModal()">
  <div class="modal-card sm" role="dialog" aria-modal="true">
    <div class="modal-head">
      <h3>AIFolio Quick Guide</h3>
      <button type="button" class="btn-icon-ghost sm" onclick="closeHelpModal()" aria-label="Close">✕</button>
    </div>
    <div class="modal-body help-list">
      <p><b>Summary:</b> Use the formatting toolbar for bold, italic, links, code, and lists. Changes reflect live on the right.</p>
      <p><b>Experience / Projects:</b> Click <b>+ Add</b> or click any row/card to edit details, upload images, or delete.</p>
      <p><b>Star icon:</b> Click ☆ on any project card to mark it featured.</p>
      <p><b>Skills:</b> Drag and drop chips to reorder them — the order saves directly to MySQL.</p>
      <p><b>Templates &amp; Settings:</b> Switch themes or update your name, photo, headline, email, and social links.</p>
      <p><b>Publish:</b> Saves your profile and pushes everything live to your public portfolio.</p>
    </div>
    <div class="modal-foot">
      <div></div>
      <button type="button" class="btn-accent" onclick="closeHelpModal()">Got it</button>
    </div>
  </div>
</div>

<!-- Toast Container -->
<div id="toast" class="toast hidden" role="status" aria-live="polite"></div>

<script src="/js/admin.js"></script>
</body>
</html>
