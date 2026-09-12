import { api } from "../api/client";
import { clearSession } from "../utils/helpers";
import { themeManager } from "../utils/theme-manager";
import type { AuthUser, Project } from "../types";

export function renderDashboard(app: HTMLElement, user: AuthUser, onProjectClick: (project: Project) => void, onLogout: () => void) {
  app.innerHTML = `
    <div class="dashboard">
      <header class="dashboard-header">
        <div class="header-left">
          <h1>Live-Canvas</h1>
          <p class="dashboard-subtitle">Hoş geldin, <strong>${user.name}</strong>. Bugün ne oluşturacağız?</p>
        </div>
        <div class="header-right">
          <div class="theme-toggle-compact" id="dashboard-theme-toggle">
            <button class="theme-btn ${themeManager.getTheme() === 'dark' ? 'active' : ''}" data-theme="dark" title="Koyu Tema">🌙</button>
            <button class="theme-btn ${themeManager.getTheme() === 'light' ? 'active' : ''}" data-theme="light" title="Açık Tema">☀️</button>
            <button class="theme-btn ${themeManager.getTheme() === 'auto' ? 'active' : ''}" data-theme="auto" title="Otomatik">🔄</button>
          </div>
          <button id="logout-button" type="button" class="logout-btn">Çıkış Yap</button>
        </div>
      </header>

      <section class="dashboard-section">
        <div class="section-header">
          <h2>Yeni Proje</h2>
        </div>
        <form id="create-project-form" class="project-form compact-form">
          <input id="project-name" name="name" type="text" placeholder="Proje adı..." required />
          <button type="submit" class="submit-btn compact">+ Oluştur</button>
        </form>
        <div id="project-status" class="auth-message"></div>
      </section>

      <section class="dashboard-section">
        <div class="section-header">
          <h2>Projelerin</h2>
          <span id="project-count" class="badge">0 Proje</span>
        </div>
        <div id="project-list-container">
          <ul id="project-list" class="project-list"></ul>
        </div>
      </section>
    </div>
  `;

  const logoutButton = app.querySelector<HTMLButtonElement>("#logout-button");
  const createProjectForm = app.querySelector<HTMLFormElement>("#create-project-form");
  const projectList = app.querySelector<HTMLUListElement>("#project-list");
  const projectStatus = app.querySelector<HTMLDivElement>("#project-status");
  const projectCountBadge = app.querySelector<HTMLSpanElement>("#project-count");

  logoutButton?.addEventListener("click", () => {
    clearSession();
    onLogout();
  });

  // Theme Toggle
  const themeToggle = app.querySelector("#dashboard-theme-toggle");
  themeToggle?.addEventListener("click", (e) => {
    const target = e.target as HTMLElement;
    if (target.classList.contains("theme-btn")) {
      const theme = target.dataset.theme as 'dark' | 'light' | 'auto';
      themeManager.setTheme(theme);
      themeToggle.querySelectorAll(".theme-btn").forEach(btn => btn.classList.remove("active"));
      target.classList.add("active");
    }
  });

  async function loadProjects() {
    if (!projectStatus || !projectList) return;
    projectStatus.textContent = "Yükleniyor...";

    try {
      const projects = await api.projects.list();
      projectList.innerHTML = "";

      if (projectCountBadge) {
        projectCountBadge.textContent = `${projects.length} Proje`;
      }

      if (projects.length === 0) {
        projectList.innerHTML = `
                    <div class="empty-state">
                        <div class="empty-icon">📂</div>
                        <p>Henüz aktif bir projeniz bulunmuyor.</p>
                        <span>Yukarıdaki formu kullanarak ilk projenizi oluşturun.</span>
                    </div>
                `;
        projectStatus.textContent = "";
        return;
      }

      projectStatus.textContent = "";
      projects.forEach((project) => {
        const li = document.createElement("li");
        li.className = "project-item";
        const created = new Date(project.createdAt).toLocaleDateString("tr-TR", {
          day: "numeric", month: "long", year: "numeric"
        });
        li.innerHTML = `
                    <div class="project-card-header">
                        <div class="project-icon">📁</div>
                        <span class="project-date">${created}</span>
                    </div>
                    <div class="project-main">
                        <strong>${project.name}</strong>
                    </div>
                    <div class="project-description">${project.description || "Açıklama belirtilmemiş."}</div>
                    <div class="project-footer">
                        <span class="user-badge">${project.members.length} Üye</span>
                        <span class="view-link">Görüntüle &rarr;</span>
                    </div>
                `;
        li.addEventListener("click", () => onProjectClick(project));
        projectList.appendChild(li);
      });
    } catch (error: any) {
      projectStatus.textContent = "Hata: " + error.message;
      projectStatus.classList.add("error");
    }
  }

  createProjectForm?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const formData = new FormData(createProjectForm);
    const name = String(formData.get("name") || "").trim();
    const description = String(formData.get("description") || "").trim();

    if (!projectStatus) return;
    try {
      projectStatus.textContent = "Oluşturuluyor...";
      projectStatus.classList.remove("error");
      await api.projects.create(name, description);
      createProjectForm.reset();
      await loadProjects();
    } catch (error: any) {
      projectStatus.textContent = error.message;
      projectStatus.classList.add("error");
    }
  });

  void loadProjects();
}
