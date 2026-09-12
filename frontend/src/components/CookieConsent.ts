export function renderCookieConsent() {
    const consent = localStorage.getItem("cookie-consent");
    if (consent === "accepted") return;

    const banner = document.createElement("div");
    banner.id = "cookie-consent-banner";
    banner.className = "cookie-consent-banner";
    banner.innerHTML = `
    <div class="cookie-content">
      <p>Bu web sitesi, size en iyi deneyimi sunmak için çerezleri (cookies) kullanmaktadır. <a href="#" id="view-cookie-policy">Çerez Politikası</a> sayfamızı inceleyebilirsiniz.</p>
      <div class="cookie-actions">
        <button id="accept-cookies" class="btn-accept">Kabul Et</button>
        <button id="decline-cookies" class="btn-decline">Reddet</button>
      </div>
    </div>
  `;

    document.body.appendChild(banner);

    document.getElementById("accept-cookies")?.addEventListener("click", () => {
        localStorage.setItem("cookie-consent", "accepted");
        banner.remove();
    });

    document.getElementById("decline-cookies")?.addEventListener("click", () => {
        localStorage.setItem("cookie-consent", "declined");
        banner.remove();
    });

    document.getElementById("view-cookie-policy")?.addEventListener("click", (e) => {
        e.preventDefault();
        // Dispatch a custom event to show the policy or use a callback
        window.dispatchEvent(new CustomEvent("show-legal", { detail: { type: "cookie" } }));
    });
}
