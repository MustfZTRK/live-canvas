import { api } from "../api/client";
import type { AuthUser, Project, ProjectRole } from "../types";
import { clearSession } from "../utils/helpers";
import { templates } from "../utils/templates";
import { themeManager } from "../utils/theme-manager";

export function renderProjectDetail(app: HTMLElement, user: AuthUser, project: Project, onBack: () => void, onLogout: () => void) {
  app.innerHTML = `
    <div class="dashboard container-full">
      <header class="dashboard-header pro-header">
        <div class="header-left">
          <button id="back-to-projects" type="button" class="back-btn">&larr;</button>
          <div class="header-title-group">
            <h1>${project.name}</h1>
            <p class="dashboard-subtitle">${project.description || "Proje detayları ve çalışma alanları."}</p>
          </div>
        </div>
        <div class="header-center">
            <!-- Canvas Panoları Dropdown -->
            <div class="canvas-dropdown">
                <button id="toggle-canvases" class="glass-btn">
                    🖼️ Canvas Panoları <span class="canvas-count">0</span>
                </button>
                <div id="canvases-panel" class="canvases-floating-panel hidden">
                    <div class="panel-inner">
                        <div class="panel-header-mini">Canvas Yönetimi</div>
                        <button id="toggle-create-canvas" class="badge-btn-mini">+ Yeni Canvas</button>
                        
                        <form id="create-canvas-form" class="mini-canvas-form hidden">
                          <select id="canvas-template" name="template" class="template-select-mini">
                            ${templates.map(t => `<option value="${t.id}">${t.icon} ${t.name}</option>`).join('')}
                          </select>
                          <input id="canvas-name" name="name" type="text" placeholder="Pano Adı..." required />
                          <button type="submit">Oluştur</button>
                        </form>
                        
                        <div id="canvas-status" class="status-msg"></div>
                        <ul id="canvas-list" class="canvas-list-mini"></ul>
                    </div>
                </div>
            </div>
            
            <!-- Ekip Üyeleri Dropdown -->
            <div class="member-dropdown">
                <button id="toggle-members" class="glass-btn">
                    👥 Ekip Üyeleri <span class="member-count">${project.members.length}</span>
                </button>
                <div id="members-panel" class="members-floating-panel hidden">
                    <div class="panel-inner">
                        <div class="panel-header-mini">Ekip Yönetimi</div>
                        <div id="member-status" class="status-msg"></div>
                        <ul id="member-list" class="member-list-mini"></ul>
                        
                        ${project.ownerId === user.id ? `
                          <form id="invite-member-form" class="mini-invite-form">
                            <input id="member-email" name="email" type="email" placeholder="E-posta..." required />
                            <select id="member-role" name="role">
                              <option value="editor">Düzenleyici</option>
                              <option value="viewer">İzleyici</option>
                            </select>
                            <button type="submit">Ekle</button>
                          </form>
                        ` : ""}
                    </div>
                </div>
            </div>
        </div>

        <div class="header-right">
          <div class="theme-toggle-compact" id="theme-toggle">
            <button class="theme-btn" data-theme="dark" title="Koyu Tema">🌙</button>
            <button class="theme-btn" data-theme="light" title="Açık Tema">☀️</button>
            <button class="theme-btn" data-theme="auto" title="Otomatik">🔄</button>
          </div>
          ${project.ownerId === user.id ? '<button id="delete-project-button" class="danger-btn-small">Projeyi Sil</button>' : ''}
          <button id="logout-button" type="button" class="logout-btn">Çıkış</button>
        </div>
      </header>

      <div class="project-layout-full">
        <main class="project-main-wide">
          <section id="workspace-container" class="workspace-section-wide">
            <div id="canvas-workspace" class="canvas-workspace">
              <div class="workspace-placeholder-full">
                <div class="placeholder-icon">🎨</div>
                <h3>Lütfen bir pano seçin</h3>
                <p>Yukarıdaki "Canvas Panoları" menüsünden bir canvas seçin veya yeni bir tane oluşturun.</p>
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  `;

  // Selectors
  const logoutButton = app.querySelector<HTMLButtonElement>("#logout-button");
  const backButton = app.querySelector<HTMLButtonElement>("#back-to-projects");
  const createCanvasForm = app.querySelector<HTMLFormElement>("#create-canvas-form");
  const toggleCreateBtn = app.querySelector<HTMLButtonElement>("#toggle-create-canvas");
  const canvasList = app.querySelector<HTMLUListElement>("#canvas-list");
  const canvasStatus = app.querySelector<HTMLDivElement>("#canvas-status");
  const memberList = app.querySelector<HTMLUListElement>("#member-list");
  const memberStatus = app.querySelector<HTMLDivElement>("#member-status");
  const inviteForm = app.querySelector<HTMLFormElement>("#invite-member-form");
  const deleteProjectButton = app.querySelector<HTMLButtonElement>("#delete-project-button");
  const toggleMembersBtn = app.querySelector<HTMLButtonElement>("#toggle-members");
  const membersPanel = app.querySelector<HTMLDivElement>("#members-panel");
  const toggleCanvasesBtn = app.querySelector<HTMLButtonElement>("#toggle-canvases");
  const canvasesPanel = app.querySelector<HTMLDivElement>("#canvases-panel");

  // Theme Toggle
  const themeToggle = app.querySelector("#theme-toggle");
  themeToggle?.addEventListener("click", (e) => {
    const target = e.target as HTMLElement;
    if (target.classList.contains("theme-btn")) {
      const theme = target.dataset.theme as 'dark' | 'light' | 'auto';
      themeManager.setTheme(theme);
      themeToggle.querySelectorAll(".theme-btn").forEach(btn => btn.classList.remove("active"));
      target.classList.add("active");
    }
  });
  
  // Set initial active theme button
  const currentTheme = themeManager.getTheme();
  themeToggle?.querySelector(`[data-theme="${currentTheme}"]`)?.classList.add("active");

  // Toggle Canvas Panel
  toggleCanvasesBtn?.addEventListener("click", (e) => {
    e.stopPropagation();
    canvasesPanel?.classList.toggle("hidden");
    membersPanel?.classList.add("hidden");
  });

  // Toggle Members Panel
  toggleMembersBtn?.addEventListener("click", (e) => {
    e.stopPropagation();
    membersPanel?.classList.toggle("hidden");
    canvasesPanel?.classList.add("hidden");
  });

  // Close panels when clicking outside
  document.addEventListener("click", (e) => {
    const target = e.target as Node;
    if (membersPanel && !membersPanel.contains(target) && e.target !== toggleMembersBtn) {
      membersPanel.classList.add("hidden");
    }
    if (canvasesPanel && !canvasesPanel.contains(target) && e.target !== toggleCanvasesBtn) {
      canvasesPanel.classList.add("hidden");
    }
  });

  logoutButton?.addEventListener("click", () => {
    clearSession();
    onLogout();
  });

  deleteProjectButton?.addEventListener("click", async () => {
    if (!confirm("Bu projeyi ve tüm altındaki panoları silmek istediğinizden emin misiniz?")) return;
    try {
      await api.projects.delete(project.id);
      onBack();
    } catch (err: any) { alert(err.message); }
  });

  backButton?.addEventListener("click", onBack);

  toggleCreateBtn?.addEventListener("click", () => {
    if (createCanvasForm) {
      createCanvasForm.classList.toggle("hidden");
    }
  });

  function renderMembers() {
    if (!memberList) return;
    memberList.innerHTML = project.members.map(m => `
      <li class="member-item-mini">
        <div class="member-avatar-mini">${m.userId.substring(0, 1).toUpperCase()}</div>
        <div class="member-info-mini">
            <span class="member-id-mini">${m.userId.substring(0, 8)}</span>
            <span class="member-role-mini">${m.role}</span>
        </div>
      </li>
    `).join("");
  }

  renderMembers();

  if (inviteForm && memberStatus) {
    inviteForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const formData = new FormData(inviteForm);
      const email = formData.get("email") as string;
      const role = formData.get("role") as ProjectRole;

      try {
        memberStatus.textContent = "Ekleniyor...";
        await api.projects.invite(project.id, email, role);
        memberStatus.textContent = "Eklendi.";
        inviteForm.reset();
        const updatedProject = await api.projects.get(project.id);
        project.members = updatedProject.members;
        renderMembers();
        const countSpan = app.querySelector(".member-count");
        if (countSpan) countSpan.textContent = String(project.members.length);
      } catch (err: any) {
        memberStatus.textContent = err.message;
        memberStatus.classList.add("error");
      }
    });
  }

  async function loadCanvases() {
    if (!canvasStatus || !canvasList) return;
    try {
      const canvases = await api.canvases.list(project.id);
      canvasList.innerHTML = "";
      if (canvases.length === 0) {
        canvasList.innerHTML = '<li class="empty-list-horizontal">Henüz pano yok.</li>';
        return;
      }

      canvases.forEach((canvas) => {
        const li = document.createElement("li");
        li.className = "canvas-card-mini";
        li.innerHTML = `
          <div class="card-icon">🖼️</div>
          <div class="card-content">
            <strong>${canvas.name}</strong>
          </div>
        `;
        li.addEventListener("click", async () => {
          // Highlight active
          canvasList.querySelectorAll(".canvas-card-mini").forEach(c => c.classList.remove("active"));
          li.classList.add("active");
          
          // Close dropdown
          canvasesPanel?.classList.add("hidden");
          
          // Import and render canvas workspace
          const { renderCanvasWorkspace } = await import("./CanvasWorkspace");
          renderCanvasWorkspace(user, project, canvas);
        });
        canvasList.appendChild(li);
      });
    } catch (error: any) {
      canvasStatus.textContent = error.message;
    }
  }

  createCanvasForm?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const formData = new FormData(createCanvasForm);
    const name = String(formData.get("name") || "").trim();
    const description = String(formData.get("description") || "").trim();
    const templateId = String(formData.get("template") || "empty");

    try {
      const newCanvas = await api.canvases.create(project.id, name, description);
      
      // Apply template if selected
      const template = templates.find(t => t.id === templateId);
      if (template && template.items.length > 0) {
        await api.canvases.update(project.id, newCanvas.id, { items: template.items, drawing: "" });
      }
      
      createCanvasForm.reset();
      createCanvasForm.style.display = "none";
      if (toggleCreateBtn) toggleCreateBtn.textContent = "+ Yeni";
      await loadCanvases();
    } catch (error: any) {
      alert(error.message);
    }
  });

  void loadCanvases();
}
