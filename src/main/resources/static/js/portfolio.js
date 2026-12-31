(() => {
  const byId = id => document.getElementById(id);
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));

  function safeUrl(url) {
    const s = String(url || '').trim();
    if (!s) return '';
    if (s.startsWith('#') || s.startsWith('/') || /^https?:\/\//i.test(s) || /^mailto:/i.test(s)) return s;
    return '';
  }

  function sanitizeRichHtml(input) {
    const raw = String(input || '').trim();
    if (!raw) return '';
    const template = document.createElement('template');
    template.innerHTML = raw;
    const allowedTags = new Set(['B', 'STRONG', 'I', 'EM', 'U', 'BR', 'P', 'DIV', 'UL', 'OL', 'LI', 'CODE', 'A']);

    function clean(node) {
      if (node.nodeType === Node.TEXT_NODE) return esc(node.textContent);
      if (node.nodeType !== Node.ELEMENT_NODE) return '';
      const tag = node.tagName.toUpperCase();
      const children = Array.from(node.childNodes).map(clean).join('');
      if (!allowedTags.has(tag)) return children;
      if (tag === 'BR') return '<br>';
      if (tag === 'A') {
        const href = safeUrl(node.getAttribute('href'));
        return href ? `<a href="${esc(href)}" target="_blank" rel="noopener">${children}</a>` : children;
      }
      const lower = tag.toLowerCase();
      return `<${lower}>${children}</${lower}>`;
    }
    return Array.from(template.content.childNodes).map(clean).join('');
  }

  let allProjects = [];
  let projOffset = 0;

  async function getJson(url) {
    const r = await fetch(url);
    if (!r.ok) throw new Error('Request failed');
    return r.json();
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme || 'midnight-purple');
  }

  function renderProfile(p) {
    if (!p) return;
    applyTheme(p.template);
    if (byId('fullName')) byId('fullName').textContent = p.fullName || 'Your Name';
    if (byId('headline')) byId('headline').textContent = p.headline || 'Java Full Stack Developer';
    if (byId('summary')) {
      const sanitized = sanitizeRichHtml(p.summary);
      byId('summary').innerHTML = sanitized || 'Building intelligent digital products and clean full-stack experiences.';
    }
    if (byId('aboutText')) byId('aboutText').textContent = p.about || 'Add your story in Settings.';
    if (byId('location')) byId('location').textContent = p.location || '';
    if (byId('contactLocation')) byId('contactLocation').textContent = p.location || '—';
    if (byId('availability')) {
      byId('availability').innerHTML = `<span class="status-dot"></span>${esc(p.availability || 'Available for opportunities')}`;
    }
    if (byId('contactEmail')) byId('contactEmail').textContent = p.email || '—';
    if (byId('contactEmailLink')) {
      byId('contactEmailLink').href = p.email ? `mailto:${p.email}` : '#contact';
    }
    if (byId('contactPhone')) byId('contactPhone').textContent = p.phone || '—';
    if (byId('footerName')) byId('footerName').textContent = p.fullName || 'AIFolio';

    const heroCta = byId('heroCtaBtn');
    if (heroCta) {
      heroCta.textContent = p.ctaText || 'See Portfolio';
      heroCta.href = safeUrl(p.ctaUrl) || '#projects';
    }

    const img = byId('profileImage');
    const ph = byId('profilePlaceholder');
    const imgUrl = safeUrl(p.profileImage);
    if (imgUrl && img) {
      img.src = imgUrl;
      img.style.display = 'block';
      if (ph) ph.style.display = 'none';
      img.onerror = () => {
        img.style.display = 'none';
        if (ph) ph.style.display = 'block';
      };
    } else if (img) {
      img.style.display = 'none';
      if (ph) ph.style.display = 'block';
    }

    for (const [id, url] of [['linkedin', p.linkedinUrl], ['github', p.githubUrl], ['website', p.websiteUrl]]) {
      const el = byId(id);
      const safe = safeUrl(url);
      if (!el) continue;
      if (safe) { el.href = safe; el.style.display = 'inline-flex'; }
      else el.style.display = 'none';
    }
  }

  function renderExperience(list) {
    const el = byId('experienceItems');
    if (!el) return;
    if (!list || !list.length) {
      el.innerHTML = '<p class="pf-muted">No experience entries added yet.</p>';
      return;
    }
    el.innerHTML = list.map(x => {
      const tags = String(x.tags || '').split(',').map(t => t.trim()).filter(Boolean);
      const end = x.endDate || 'Present';
      return `
        <article class="pf-tl-row">
          <div class="pf-tl-date">
            ${esc(x.startDate || '—')}
            <span>${esc(end)}</span>
          </div>
          <div class="pf-tl-axis"><span class="pf-tl-dot"></span></div>
          <div class="pf-tl-card">
            <h3>${esc(x.title)}</h3>
            ${x.subtitle ? `<div class="pf-tl-sub">${esc(x.subtitle)}</div>` : ''}
            ${x.description ? `<p class="pf-tl-desc">${esc(x.description)}</p>` : ''}
            ${tags.length ? `<div class="pf-tl-tags">${tags.slice(0, 4).map(t => `<span class="pf-mini-pill">${esc(t)}</span>`).join('')}</div>` : ''}
          </div>
        </article>`;
    }).join('');
  }

  function renderProjectsPage() {
    const el = byId('projectItems');
    if (!el) return;
    if (!allProjects.length) {
      el.innerHTML = '<p class="pf-muted">No projects added yet.</p>';
      return;
    }
    const pageSize = 3;
    if (projOffset >= allProjects.length) projOffset = 0;
    if (projOffset < 0) projOffset = Math.max(0, allProjects.length - pageSize);
    const slice = allProjects.slice(projOffset, projOffset + pageSize);

    el.innerHTML = slice.map(x => {
      const img = safeUrl(x.imageUrl);
      const link = safeUrl(x.linkUrl);
      const firstTag = String(x.tags || x.subtitle || '').split(',')[0].trim();
      const dotColor = /^#[0-9a-f]{3,8}$/i.test(x.badgeColor || '') ? x.badgeColor : '#a855f7';
      return `
        <article class="pf-proj-card">
          ${img ? `<img src="${esc(img)}" alt="${esc(x.title)}">` : ''}
          <h3>${esc(x.title)}</h3>
          <p>${esc(x.description || x.subtitle || '')}</p>
          <div class="pf-proj-foot">
            ${link ? `<a class="pf-learn-link" href="${esc(link)}" target="_blank" rel="noopener">Learn more ↗</a>` : '<span class="pf-learn-link" style="opacity:.6">Case study</span>'}
            ${firstTag ? `<span class="proj-tag-pill"><span class="proj-dot" style="background:${dotColor}"></span>${esc(firstTag)}</span>` : ''}
          </div>
        </article>`;
    }).join('');

    const prev = byId('projPrev');
    const next = byId('projNext');
    const showNav = allProjects.length > pageSize;
    if (prev) prev.style.opacity = showNav ? '1' : '0.4';
    if (next) next.style.opacity = showNav ? '1' : '0.4';
  }

  function renderSkills(list) {
    const el = byId('skillItems');
    if (!el) return;
    if (byId('skillCount')) byId('skillCount').textContent = list?.length ? `${list.length} skills` : '';
    if (!list || !list.length) {
      el.innerHTML = '<p class="pf-muted">Skills coming soon.</p>';
      return;
    }
    el.innerHTML = list.map(x => `<span class="pf-skill-pill">${esc(x.title)}</span>`).join('');
  }

  function renderCards(elId, list, emptyMsg) {
    const el = byId(elId);
    if (!el) return;
    if (!list || !list.length) {
      el.innerHTML = `<p class="pf-muted">${esc(emptyMsg)}</p>`;
      return;
    }
    el.innerHTML = list.map(x => {
      const date = [x.startDate, x.endDate].filter(Boolean).join(' – ');
      const link = safeUrl(x.linkUrl);
      return `
        <article class="pf-info-card">
          ${date ? `<span class="pf-info-date">${esc(date)}</span>` : ''}
          <h3>${esc(x.title)}</h3>
          ${x.subtitle ? `<div class="pf-tl-sub">${esc(x.subtitle)}</div>` : ''}
          ${x.description ? `<p class="pf-tl-desc" style="margin-bottom:8px">${esc(x.description)}</p>` : ''}
          ${link ? `<a class="pf-learn-link" href="${esc(link)}" target="_blank" rel="noopener">View credential ↗</a>` : ''}
        </article>`;
    }).join('');
  }

  async function loadPortfolio() {
    try {
      const [profile, experience, projects, skills, education, certificates] = await Promise.all([
        getJson('/api/public/profile'),
        getJson('/api/public/items/experience'),
        getJson('/api/public/items/projects'),
        getJson('/api/public/items/skills'),
        getJson('/api/public/items/education'),
        getJson('/api/public/items/certificates')
      ]);
      renderProfile(profile);
      renderExperience(experience);
      allProjects = projects || [];
      renderProjectsPage();
      renderSkills(skills);
      renderCards('educationItems', education, 'Education details coming soon.');
      renderCards('certificateItems', certificates, 'Certificates coming soon.');
    } catch (e) {
      console.error('Portfolio load error:', e);
    }
  }

  byId('projPrev')?.addEventListener('click', () => {
    if (allProjects.length <= 3) return;
    projOffset = projOffset - 1;
    renderProjectsPage();
  });
  byId('projNext')?.addEventListener('click', () => {
    if (allProjects.length <= 3) return;
    projOffset = (projOffset + 1) % allProjects.length;
    renderProjectsPage();
  });

  // Live Draft Preview bridge from Admin Dashboard iframe parent
  window.addEventListener('message', ev => {
    if (ev.origin !== window.location.origin) return;
    const msg = ev.data;
    if (!msg || typeof msg !== 'object') return;
    if (msg.type === 'aifolio:draftProfile') {
      renderProfile(msg.profile);
    } else if (msg.type === 'aifolio:draftTheme') {
      applyTheme(msg.theme);
    } else if (msg.type === 'aifolio:reload') {
      loadPortfolio();
    }
  });

  loadPortfolio();
})();
