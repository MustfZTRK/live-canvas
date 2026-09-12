import "./style.css";
import "./styles/features.css";
import { api } from "./api/client";
import { getStoredUser } from "./utils/helpers";
import { renderAuth } from "./components/Auth";
import { renderDashboard } from "./components/Dashboard";
import { renderProjectDetail } from "./components/ProjectDetail";
import { renderLandingPage } from "./components/LandingPage";
import { renderLegalPage } from "./components/Legal";
import { renderCookieConsent } from "./components/CookieConsent";
import type { AuthUser, Project } from "./types";

const app = document.querySelector<HTMLDivElement>("#app");

function init() {
  if (!app) return;

  renderCookieConsent();
  
 

  window.addEventListener("show-legal", (e: any) => {
    showLegal(e.detail.type);
  });

  const urlParams = new URLSearchParams(window.location.search);
  const viewToken = urlParams.get("viewToken");

  if (viewToken) {
    handlePublicView(viewToken);
  } else {
    const user = getStoredUser();
    if (user) {
      showDashboard(user);
    } else {
      showLandingPage();
    }
  }
}

function showLandingPage() {
  if (!app) return;
  renderLandingPage(
    app,
    () => showAuth("login"),
    () => showAuth("register")
  );
}

function showAuth(mode: "login" | "register" = "login") {
  if (!app) return;
  renderAuth(app, (user) => showDashboard(user), mode);
}

function showDashboard(user: AuthUser) {
  if (!app) return;
  renderDashboard(
    app,
    user,
    (project) => showProjectDetail(user, project),
    () => showLandingPage()
  );
}

function showProjectDetail(user: AuthUser, project: Project) {
  if (!app) return;
  renderProjectDetail(
    app,
    user,
    project,
    () => showDashboard(user),
    () => showLandingPage()
  );
}

function showLegal(type: "cookie" | "privacy" | "terms") {
  if (!app) return;
  renderLegalPage(app, type, () => {
    const user = getStoredUser();
    if (user) showDashboard(user);
    else showLandingPage();
  });
}

async function handlePublicView(token: string) {
  if (!app) return;
  try {
    const canvas = await api.canvases.getPublic(token);
    const mockUser: AuthUser = { id: "guest", name: "Misafir", email: "" };
    const mockProject: any = {
      id: canvas.projectId,
      members: [{ userId: "guest", role: "viewer" }]
    };

    app.innerHTML = `
      <div class="dashboard">
        <header class="dashboard-header">
          <div>
            <h1>Live-Canvas</h1>
            <p class="dashboard-subtitle">Şu an paylaşılan bir panoyu izliyorsunuz.</p>
          </div>
          <button id="back-to-home" class="nav-btn">Giriş Yap</button>
        </header>
        <div id="canvas-workspace" class="canvas-workspace"></div>
      </div>
    `;

    document.getElementById("back-to-home")?.addEventListener("click", () => {
      window.location.href = window.location.pathname;
    });

    const { renderCanvasWorkspace } = await import("./components/CanvasWorkspace");
    renderCanvasWorkspace(mockUser, mockProject, canvas);
  } catch (err: any) {
    alert(err.message);
    window.location.href = window.location.pathname;
  }
}

init();
