<%@ page contentType="text/html;charset=UTF-8" %><!DOCTYPE html>
<html lang="en" data-theme="midnight-purple">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>AIFolio — Portfolio</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/css/site.css">
</head>
<body class="portfolio-body">
<header class="pf-top">
  <a class="brand" href="#home">
    <span class="ai-badge">AI</span>
    <span class="brand-text">AIFolio</span>
  </a>
  <nav class="pf-nav">
    <a href="#home" class="active">Home</a>
    <a href="#experience">Experience</a>
    <a href="#projects">Projects</a>
    <a href="#skills">Skills</a>
    <a href="#education">Education</a>
    <a href="#contact">Contact</a>
  </nav>
  <div class="pf-top-actions">
    <a class="pf-login-link" href="/admin/login-page">Log In</a>
    <a class="btn-accent sm" id="navCtaBtn" href="#contact">Hire Me</a>
  </div>
</header>

<main class="pf-wrap">
  <!-- Hero -->
  <section class="pf-hero" id="home">
    <div class="pf-hero-glow"></div>
    <div class="pf-hero-copy">
      <div class="pf-status" id="availability"><span class="status-dot"></span>Available for opportunities</div>
      <h1 class="pf-title">
        Hello,<br>
        I'm <span id="fullName">Alex Chen</span>, an<br>
        <em class="gradient-text" id="headline">AI Product Designer</em>
      </h1>
      <div id="summary" class="pf-summary"></div>
      <div class="pf-hero-actions">
        <a class="btn-accent" id="heroCtaBtn" href="#projects">See Portfolio</a>
        <div class="pf-socials">
          <a id="linkedin" class="pf-social-pill" target="_blank" rel="noopener" style="display:none">LinkedIn ↗</a>
          <a id="github" class="pf-social-pill" target="_blank" rel="noopener" style="display:none">GitHub ↗</a>
          <a id="website" class="pf-social-pill" target="_blank" rel="noopener" style="display:none">Website ↗</a>
        </div>
      </div>
    </div>
    <div class="pf-hero-media">
      <div class="pf-portrait-ring">
        <img id="profileImage" class="pf-hero-photo" src="" alt="Profile portrait" style="display:none">
        <div id="profilePlaceholder" class="pf-photo-placeholder" aria-hidden="true">
          <svg viewBox="0 0 240 280" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="avBg" x1="0" y1="0" x2="240" y2="280" gradientUnits="userSpaceOnUse">
                <stop stop-color="#2c1d4d"/>
                <stop offset="1" stop-color="#141322"/>
              </linearGradient>
              <radialGradient id="avGlow" cx="50%" cy="32%" r="55%">
                <stop stop-color="#a855f7" stop-opacity="0.55"/>
                <stop offset="1" stop-color="#a855f7" stop-opacity="0"/>
              </radialGradient>
            </defs>
            <rect width="240" height="280" fill="url(#avBg)"/>
            <rect width="240" height="280" fill="url(#avGlow)"/>
            <circle cx="120" cy="108" r="44" fill="#d8ccff" fill-opacity="0.88"/>
            <path d="M46 280C46 218 78 176 120 176C162 176 194 218 194 280H46Z" fill="#c7b8ff" fill-opacity="0.72"/>
          </svg>
        </div>
      </div>
    </div>
  </section>

  <!-- Experience -->
  <section id="experience" class="pf-section">
    <div class="pf-section-head">
      <h2>Experience</h2>
      <a class="btn-accent xs" href="/admin">Manage Experience</a>
    </div>
    <div id="experienceItems" class="pf-timeline"></div>
  </section>

  <!-- Projects -->
  <section id="projects" class="pf-section">
    <div class="pf-section-head">
      <h2>Projects</h2>
      <div class="pf-carousel-controls">
        <button type="button" class="pf-circle-btn" id="projPrev" aria-label="Previous projects">&#8249;</button>
        <button type="button" class="pf-circle-btn" id="projNext" aria-label="Next projects">&#8250;</button>
      </div>
    </div>
    <div class="pf-projects-viewport">
      <div id="projectItems" class="pf-projects-grid"></div>
    </div>
  </section>

  <!-- Skills -->
  <section id="skills" class="pf-section">
    <div class="pf-section-head">
      <h2>Skills</h2>
      <div class="pf-carousel-controls">
        <span class="pf-muted-count" id="skillCount"></span>
      </div>
    </div>
    <div id="skillItems" class="pf-skills-wrap"></div>
  </section>

  <!-- About -->
  <section id="about" class="pf-section">
    <div class="pf-section-head">
      <h2>About</h2>
      <span class="pf-location-pill" id="location"></span>
    </div>
    <div class="pf-about-card">
      <p id="aboutText" class="pf-muted"></p>
    </div>
  </section>

  <!-- Education -->
  <section id="education" class="pf-section">
    <div class="pf-section-head">
      <h2>Education</h2>
    </div>
    <div id="educationItems" class="pf-cards-grid"></div>
  </section>

  <!-- Certificates -->
  <section id="certificates" class="pf-section">
    <div class="pf-section-head">
      <h2>Certificates</h2>
    </div>
    <div id="certificateItems" class="pf-cards-grid"></div>
  </section>

  <!-- Contact -->
  <section id="contact" class="pf-section">
    <div class="pf-section-head">
      <h2>Contact</h2>
    </div>
    <div class="pf-contact-grid">
      <div class="pf-contact-card">
        <span class="pf-contact-label">Email</span>
        <a id="contactEmailLink" href="#"><strong id="contactEmail">hello@aifolio.dev</strong></a>
      </div>
      <div class="pf-contact-card">
        <span class="pf-contact-label">Phone</span>
        <strong id="contactPhone">—</strong>
      </div>
      <div class="pf-contact-card">
        <span class="pf-contact-label">Location</span>
        <strong id="contactLocation">—</strong>
      </div>
    </div>
  </section>
</main>

<footer class="pf-footer">
  <span>© <span id="footerName">AIFolio</span> · Built with AI<span>Folio</span></span>
</footer>

<script src="/js/portfolio.js"></script>
</body>
</html>
