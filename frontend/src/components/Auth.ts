import { api } from "../api/client";
import { storeSession } from "../utils/helpers";
import type { AuthUser } from "../types";

export function renderAuth(app: HTMLElement, onLogin: (user: AuthUser) => void, initialMode: "login" | "register" = "login") {
  app.innerHTML = `
    <div class="auth-container">
      <h1>Live-Canvas</h1>
      <p class="auth-subtitle">Projelerini yönetmek için giriş yap veya yeni hesap oluştur.</p>
      <div class="auth-toggle">
        <button id="show-login" class="auth-toggle-button ${initialMode === "login" ? "active" : ""}" type="button">Giriş</button>
        <button id="show-register" class="auth-toggle-button ${initialMode === "register" ? "active" : ""}" type="button">Kayıt Ol</button>
      </div>
      <div id="message" class="auth-message"></div>
      <form id="login-form" class="auth-form ${initialMode === "login" ? "" : "hidden"}">
        <div class="auth-field">
          <label for="login-email">E-posta</label>
          <input id="login-email" name="email" type="email" autocomplete="email" required />
        </div>
        <div class="auth-field">
          <label for="login-password">Parola</label>
          <input id="login-password" name="password" type="password" autocomplete="current-password" required />
        </div>
        <button type="submit">Giriş Yap</button>
      </form>
      <form id="register-form" class="auth-form ${initialMode === "register" ? "" : "hidden"}">
        <div class="auth-field">
          <label for="register-name">Ad Soyad</label>
          <input id="register-name" name="name" type="text" autocomplete="name" required />
        </div>
        <div class="auth-field">
          <label for="register-email">E-posta</label>
          <input id="register-email" name="email" type="email" autocomplete="email" required />
        </div>
        <div class="auth-field">
          <label for="register-password">Parola</label>
          <input id="register-password" name="password" type="password" autocomplete="new-password" required />
        </div>
        <button type="submit">Kayıt Ol</button>
      </form>
      <button id="back-to-landing" class="secondary-button" style="margin-top: 1rem; width: 100%;">Geri Dön</button>
    </div>
  `;

  const messageEl = app.querySelector<HTMLDivElement>("#message");
  const loginForm = app.querySelector<HTMLFormElement>("#login-form");
  const registerForm = app.querySelector<HTMLFormElement>("#register-form");
  const showLoginButton = app.querySelector<HTMLButtonElement>("#show-login");
  const showRegisterButton = app.querySelector<HTMLButtonElement>("#show-register");
  const backButton = app.querySelector<HTMLButtonElement>("#back-to-landing");

  backButton?.addEventListener("click", () => {
    window.location.reload(); // Simple way to go back to landing
  });

  function setMessage(text: string, type: "error" | "success") {
    if (!messageEl) return;
    messageEl.textContent = text;
    messageEl.classList.remove("error", "success");
    messageEl.classList.add(type);
  }

  showLoginButton?.addEventListener("click", () => {
    showLoginButton.classList.add("active");
    showRegisterButton?.classList.remove("active");
    loginForm?.classList.remove("hidden");
    registerForm?.classList.add("hidden");
    setMessage("", "success");
  });

  showRegisterButton?.addEventListener("click", () => {
    showRegisterButton.classList.add("active");
    showLoginButton?.classList.remove("active");
    registerForm?.classList.remove("hidden");
    loginForm?.classList.add("hidden");
    setMessage("", "success");
  });

  loginForm?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const formData = new FormData(loginForm);
    const email = String(formData.get("email") || "").trim();
    const password = String(formData.get("password") || "");

    try {
      setMessage("Giriş yapılıyor...", "success");
      const auth = await api.auth.login({ email, password });
      storeSession(auth.token, auth.user);
      onLogin(auth.user);
    } catch (error: any) {
      setMessage(error.message, "error");
    }
  });

  registerForm?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const formData = new FormData(registerForm);
    const name = String(formData.get("name") || "").trim();
    const email = String(formData.get("email") || "").trim();
    const password = String(formData.get("password") || "");

    try {
      setMessage("Hesap oluşturuluyor...", "success");
      const auth = await api.auth.register({ name, email, password });
      storeSession(auth.token, auth.user);
      onLogin(auth.user);
    } catch (error: any) {
      setMessage(error.message, "error");
    }
  });
}
