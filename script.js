const DATA_URL = "data/portfolio.json";
const THEME_KEY = "portfolio.theme";
const DEFAULT_THEME = "matrix";
const THEMES = ["matrix", "amber", "cyan", "light"];

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

async function init() {
  applyTheme(getSavedTheme());
  $("#year").textContent = new Date().getFullYear();
  bindThemeSwitcher();

  try {
    const portfolio = await loadPortfolio();
    renderPortfolio(portfolio);
    initScrollReveals();
    runBootSequence();
    scrollToCurrentHash();
  } catch (error) {
    renderLoadError(error);
  }
}

async function runBootSequence() {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (reducedMotion) {
    document.body.classList.remove("preboot");
    document.body.classList.add("boot-complete");
    return;
  }

  const typedNodes = $$("[data-typewrite]").map((node) => ({
    node,
    text: node.textContent,
  }));
  const bootLines = $$("[data-boot-line]");

  document.body.classList.add("booting");
  typedNodes.forEach(({ node }) => {
    node.textContent = "";
  });
  document.body.classList.remove("preboot");

  if (bootLines[0]) {
    bootLines[0].classList.add("boot-visible");
    await sleep(260);
  }

  for (const item of typedNodes) {
    await typeText(item.node, item.text, item.node.dataset.typewrite === "role" ? 48 : 18);
    await sleep(180);
  }

  for (const line of bootLines.slice(1)) {
    line.classList.add("boot-visible");
    await sleep(110);
  }

  document.body.classList.remove("booting");
  document.body.classList.add("boot-complete");
}

function initScrollReveals() {
  const revealItems = $$(".reveal-card");
  if (!revealItems.length) return;

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
    revealItems.forEach((item) => item.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.18 },
  );

  revealItems.forEach((item) => observer.observe(item));
}

function sleep(ms) {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

async function typeText(node, text, speed) {
  for (const character of text) {
    node.textContent += character;
    await sleep(speed);
  }
}

function getSavedTheme() {
  try {
    return localStorage.getItem(THEME_KEY) || DEFAULT_THEME;
  } catch {
    return DEFAULT_THEME;
  }
}

function bindThemeSwitcher() {
  $$("[data-theme-choice]").forEach((button) => {
    button.addEventListener("click", () => {
      const theme = button.dataset.themeChoice;
      applyTheme(theme);
      try {
        localStorage.setItem(THEME_KEY, theme);
      } catch {
        // The selected theme still applies for the current visit.
      }
    });
  });
}

function applyTheme(theme) {
  const nextTheme = THEMES.includes(theme) ? theme : DEFAULT_THEME;
  document.documentElement.dataset.theme = nextTheme;

  $$("[data-theme-choice]").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.themeChoice === nextTheme));
  });
}

async function loadPortfolio() {
  const response = await fetch(DATA_URL, { cache: "no-store" });

  if (!response.ok) {
    throw new Error(`Could not load ${DATA_URL}`);
  }

  return response.json();
}

function renderPortfolio(portfolio) {
  bindText(portfolio);
  bindLinks(portfolio.profile);
  bindProfilePhoto(portfolio.profile);
  renderStatus(portfolio.status || []);
  renderCaseStudy(portfolio.caseStudy);
  renderProjects(portfolio.projects || []);
  renderExperience(portfolio.experience || []);
  renderSkills(portfolio.skills || []);
  renderServices(portfolio.services || []);
  renderMetrics(portfolio.metrics || []);
  document.title = `${portfolio.profile.name} | ${portfolio.profile.role}`;
}

function bindProfilePhoto(profile) {
  const photo = $("[data-profile-photo]");
  if (!photo) return;

  photo.src = profile.photo || "";
  photo.alt = profile.name || "Profile photo";
  photo.closest(".profile-preview").hidden = !profile.photo;
}

function bindText(data) {
  $$("[data-bind]").forEach((node) => {
    const value = getByPath(data, node.dataset.bind);
    node.textContent = value || "";
  });
}

function bindLinks(profile) {
  const emailLink = $("[data-email-link]");
  emailLink.href = `mailto:${profile.email}`;

  ["github", "linkedin", "resume"].forEach((key) => {
    $$(`[data-link="${key}"]`).forEach((link) => {
      link.href = profile[key] || "#";
      link.hidden = !profile[key];
    });
  });
}

function renderStatus(items) {
  $("[data-status]").innerHTML = items
    .map(
      (item) => {
        const statusClass = String(item.value).toLowerCase() === "online" ? " status-online" : "";

        return `
        <div>
          <span class="status-key">${escapeHtml(item.label)}</span>
          <strong class="${statusClass.trim()}">${escapeHtml(item.value)}</strong>
        </div>
      `;
      },
    )
    .join("");
}

function renderProjects(projects) {
  $("[data-projects]").innerHTML = projects.map(projectTemplate).join("");
}

function renderCaseStudy(caseStudy) {
  const target = $("[data-case-study]");
  const section = $("#case-study");
  if (!target || !section) return;

  if (!caseStudy) {
    section.hidden = true;
    return;
  }

  const proof = caseStudy.proof || [];
  const built = caseStudy.built || [];
  const requestFlow = caseStudy.requestFlow || [];

  target.innerHTML = `
    <article class="terminal-window case-study-terminal reveal-card">
      <div class="terminal-top">
        <span class="dot red"></span>
        <span class="dot amber"></span>
        <span class="dot green"></span>
        <span class="terminal-title">${escapeHtml(slugify(caseStudy.project))}.md</span>
      </div>
      <div class="terminal-screen compact">
        <div class="case-study-grid">
          <div class="case-study-main">
            <p class="project-type">featured project</p>
            <h3>${escapeHtml(caseStudy.project)}</h3>
            <dl class="case-study-points">
              <div>
                <dt>problem</dt>
                <dd>${escapeHtml(caseStudy.problem)}</dd>
              </div>
              <div>
                <dt>my role</dt>
                <dd>${escapeHtml(caseStudy.role)}</dd>
              </div>
            </dl>
          </div>
          <aside class="case-study-proof" aria-label="Case study proof points">
            ${proof.map((item) => `<span>${escapeHtml(item)}</span>`).join("")}
          </aside>
        </div>
        ${requestFlow.length ? `
          <div class="case-study-flow">
            <h4 id="request-flow-title">From IDE request to streamed response</h4>
            <ol aria-labelledby="request-flow-title">
              ${requestFlow.map((step) => `
                <li>
                  <strong>${escapeHtml(step.title)}</strong>
                  <p>${escapeHtml(step.detail)}</p>
                </li>
              `).join("")}
            </ol>
          </div>
        ` : ""}
        <div class="case-study-built">
          <p class="prompt">$ shipped</p>
          <ul class="terminal-list">
            ${built.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}
          </ul>
        </div>
      </div>
    </article>
  `;
}

function renderExperience(experienceItems) {
  const target = $("[data-experience]");
  if (!target) return;

  target.innerHTML = experienceItems.map(experienceTemplate).join("");
}

function experienceTemplate(item) {
  return `
    <article class="terminal-window experience-card reveal-card">
      <div class="terminal-top">
        <span class="dot green"></span>
        <span class="terminal-title">${escapeHtml(slugify(item.title))}.log</span>
      </div>
      <div class="terminal-screen compact">
        <p class="project-type">${escapeHtml(item.role)}</p>
        <h3>${escapeHtml(item.title)}</h3>
        <p>${escapeHtml(item.description)}</p>
        <ul class="terminal-list">
          ${(item.highlights || []).map((highlight) => `<li>${escapeHtml(highlight)}</li>`).join("")}
        </ul>
      </div>
    </article>
  `;
}

function projectTemplate(project, index) {
  let media = "";
  if (project.image) {
    media = `<img src="${escapeHtml(project.image)}" alt="${escapeHtml(project.imageAlt)}" loading="lazy" />`;
  } else if (project.preview?.length) {
    media = `
      <div class="project-preview">
        <p class="prompt">$ cat workflow.txt</p>
        <ol aria-label="Project workflow">
          ${project.preview.map((step) => `<li>${escapeHtml(step)}</li>`).join("")}
        </ol>
      </div>
    `;
  }

  const caseStudy = project.caseStudyId
    ? `<a href="#${encodeURIComponent(project.caseStudyId)}">case study</a>`
    : "";
  const live = project.liveUrl
    ? `<a href="${escapeHtml(project.liveUrl)}" target="_blank" rel="noreferrer">live</a>`
    : "";
  const repo = project.repoUrl
    ? `<a href="${escapeHtml(project.repoUrl)}" target="_blank" rel="noreferrer">repo</a>`
    : "";

  return `
    <article class="project-card reveal-card">
      <div class="project-head">
        <span>repo/${escapeHtml(slugify(project.name))}</span>
        <span>${String(index + 1).padStart(2, "0")}</span>
      </div>
      ${media ? `<div class="project-media">${media}</div>` : ""}
      <div class="project-body">
        <p class="project-type">${escapeHtml(project.type || "Project")}</p>
        <h3>${escapeHtml(project.name)}</h3>
        <p>${escapeHtml(project.description)}</p>
        <div class="tag-list">
          ${(project.stack || []).map((item) => `<span class="tag">${escapeHtml(item)}</span>`).join("")}
        </div>
        ${caseStudy || live || repo ? `<div class="project-links">${caseStudy}${live}${repo}</div>` : ""}
      </div>
    </article>
  `;
}

function renderSkills(skills) {
  const lines = skills.map((skill, index) => `  "${index + 1}": "${escapeHtml(skill)}"`).join(",\n");
  $("[data-skills]").innerHTML = `{\n${lines}\n}`;
}

function renderServices(services) {
  $("[data-services]").innerHTML = services
    .map(
      (service, index) => `
        <article class="service-card reveal-card">
          <span class="file-name">service-${String(index + 1).padStart(2, "0")}.md</span>
          <h3>${escapeHtml(service.title)}</h3>
          <p>${escapeHtml(service.description)}</p>
        </article>
      `,
    )
    .join("");
}

function renderMetrics(metrics) {
  $("[data-metrics]").innerHTML = metrics
    .map((metric) => `<span class="metric">${escapeHtml(metric)}</span>`)
    .join("");
}

function renderLoadError(error) {
  const message = `
    <article class="terminal-window load-error">
      <div class="terminal-top">
        <span class="dot red"></span>
        <span class="terminal-title">load-error.log</span>
      </div>
      <div class="terminal-screen compact">
        <p><span class="prompt">error</span> Could not load <code>${DATA_URL}</code>.</p>
        <p>Run the site through a local server or deploy it to a static host. Raw file opening can block JSON fetches.</p>
        <p class="muted">${escapeHtml(error.message)}</p>
      </div>
    </article>
  `;

  $("main").insertAdjacentHTML("afterbegin", message);
}

function scrollToCurrentHash() {
  if (!window.location.hash) return;

  // JSON rendering can move the target after the browser's initial anchor jump.
  requestAnimationFrame(() => {
    const hash = window.location.hash.slice(1);
    let id = hash;
    try {
      id = decodeURIComponent(hash);
    } catch {
      // A malformed escape may still be part of a literal element ID.
    }
    document.getElementById(id)?.scrollIntoView({ behavior: "instant", block: "start" });
  });
}

function getByPath(data, path) {
  return path.split(".").reduce((value, key) => value?.[key], data);
}

function slugify(value) {
  return String(value || "project")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function escapeHtml(value) {
  return String(value || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

init();
