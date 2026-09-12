import { getTheme, toggleTheme } from "../utils/theme";

export function renderLandingPage(app: HTMLElement, onLoginClick: () => void, onRegisterClick: () => void) {
  app.innerHTML = `
    <div class="landing-page">
      <nav class="landing-nav">
        <div class="nav-logo">
          <span class="logo-icon">🎨</span>
          <span class="logo-text">Live-Canvas</span>
        </div>
        <div class="nav-links">
          <a href="#features">Özellikler</a>
          <a href="#about">Hakkımızda</a>
          <button id="theme-toggle" class="theme-toggle" title="Tema Değiştir">🌙</button>
          <button id="nav-login-btn" class="nav-btn">Giriş Yap</button>
          <button id="nav-register-btn" class="nav-btn primary">Hemen Başla</button>
        </div>
      </nav>

      <header class="hero-section">
        <div class="hero-content">
          <h1 class="hero-title">Fikirlerinizi <span class="gradient-text">Canlı</span> Bir Tuvale Dönüştürün</h1>
          <p class="hero-subtitle">Ekibinizle gerçek zamanlı olarak notlar alın, çizimler yapın ve projelerinizi görselleştirin. Sınır tanımayan bir işbirliği deneyimi.</p>
          <div class="hero-actions">
            <button id="hero-start-btn" class="cta-button">Ücretsiz Başlayın</button>
            <button class="secondary-button">Demoyu İzle</button>
          </div>
        </div>
        <div class="hero-preview">
          <div class="preview-card">
            <div class="preview-dot red"></div>
            <div class="preview-dot yellow"></div>
            <div class="preview-dot green"></div>
            <div class="preview-content">
              <div class="preview-note" style="top: 20%; left: 10%; background: #fef08a;">⚡ Gerçek Zamanlı</div>
              <div class="preview-note" style="top: 40%; left: 50%; background: #bfdbfe;">🖌️ Serbest Çizim</div>
              <div class="preview-note" style="top: 60%; left: 20%; background: #bbf7d0;">👥 Takım Çalışması</div>
            </div>
          </div>
        </div>
      </header>

      <section id="features" class="features-section">
        <h2 class="section-title">Neden Live-Canvas?</h2>
        <div class="features-grid">
          <div class="feature-card">
            <div class="feature-icon">🚀</div>
            <h3>Anlık Senkronizasyon</h3>
            <p>WebSocket teknolojisi ile tüm değişiklikler saniyeler içinde tüm ekibinize ulaşır.</p>
          </div>
          <div class="feature-card">
            <div class="feature-icon">📝</div>
            <h3>Zengin İçerik</h3>
            <p>Notlar, videolar, görseller ve bağlantı kartları ile pano içeriğinizi zenginleştirin.</p>
          </div>
          <div class="feature-card">
            <div class="feature-icon">✍️</div>
            <h3>Yaratıcı Çizim</h3>
            <p>Entegre beyaz tahta özelliği ile fikirlerinizi özgürce çizin ve boyayın.</p>
          </div>
          <div class="feature-card">
            <div class="feature-icon">🔗</div>
            <h3>Kolay Paylaşım</h3>
            <p>Projelerinizi tek bir bağlantı ile misafirlerinize açın veya ekibinizi davet edin.</p>
          </div>
        </div>
      </section>

      <section id="about" class="about-section">
        <div class="about-content">
          <h2>İşbirliğinin Yeni Adı</h2>
          <p>Live-Canvas, modern tasarım ekipleri, yazılımcılar ve içerik üreticileri için tasarlanmış hibrit bir çalışma alanıdır. Karmaşıklığı azaltır, yaratıcılığı artırır.</p>
          <ul class="about-list">
            <li>✅ Kurulum gerektirmez, tarayıcıda çalışır.</li>
            <li>✅ Verileriniz güvenle saklanır ve yedeklenir.</li>
            <li>✅ Kullanıcı dostu, minimalist arayüz.</li>
          </ul>
        </div>
      </section>

      <footer class="landing-footer">
        <p>&copy; 2026 Live-Canvas. Tüm hakları saklıdır.</p>
        <div class="footer-links">
          <a href="#" id="link-privacy">Gizlilik Politikası</a>
          <a href="#" id="link-terms">Kullanım Şartları</a>
          <a href="#" id="link-cookie">Çerez Politikası</a>
        </div>
      </footer>
    </div>
  `;

  const themeBtn = document.getElementById("theme-toggle") as HTMLButtonElement;
  if (themeBtn) {
    themeBtn.textContent = getTheme() === "light" ? "☀️" : "🌙";
    themeBtn.addEventListener("click", () => {
      const next = toggleTheme();
      themeBtn.textContent = next === "light" ? "☀️" : "🌙";
    });
  }

  document.getElementById("nav-login-btn")?.addEventListener("click", onLoginClick);
  document.getElementById("nav-register-btn")?.addEventListener("click", onRegisterClick);
  document.getElementById("hero-start-btn")?.addEventListener("click", onRegisterClick);

  document.getElementById("link-privacy")?.addEventListener("click", (e) => {
    e.preventDefault();
    window.dispatchEvent(new CustomEvent("show-legal", { detail: { type: "privacy" } }));
  });
  document.getElementById("link-terms")?.addEventListener("click", (e) => {
    e.preventDefault();
    window.dispatchEvent(new CustomEvent("show-legal", { detail: { type: "terms" } }));
  });
  document.getElementById("link-cookie")?.addEventListener("click", (e) => {
    e.preventDefault();
    window.dispatchEvent(new CustomEvent("show-legal", { detail: { type: "cookie" } }));
  });
}
