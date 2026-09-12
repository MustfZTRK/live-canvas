export function renderLegalPage(app: HTMLElement, type: "cookie" | "privacy" | "terms", onBack: () => void) {
    const titles = {
        cookie: "Çerez Politikası",
        privacy: "Gizlilik Politikası",
        terms: "Kullanım Şartları"
    };

    const content = {
        cookie: `
      <p>Live-Canvas olarak, web sitemizin düzgün çalışması ve deneyiminizi geliştirmek için çerezleri kullanıyoruz.</p>
      <h3>Çerez Nedir?</h3>
      <p>Çerezler, web sitemizi ziyaret ettiğinizde bilgisayarınıza veya mobil cihazınıza kaydedilen küçük metin dosyalarıdır.</p>
      <h3>Neden Çerez Kullanıyoruz?</h3>
      <ul>
        <li>Oturum Yönetimi: Giriş yapmanızı ve oturumunuzun açık kalmasını sağlamak.</li>
        <li>Tercihler: Tema seçimi (gece/gündüz modu) gibi tercihlerinizi hatırlamak.</li>
        <li>Performans: Sitedeki hataları takip etmek ve hızı optimize etmek.</li>
      </ul>
      <p>Çerez ayarlarınızı tarayıcınızdan istediğiniz zaman değiştirebilirsiniz.</p>
    `,
        privacy: `
      <p>Verilerinizin gizliliği bizim için en önemli önceliktir.</p>
      <h3>Toplanan Bilgiler</h3>
      <p>Sizden kayıt sırasında aldığımız e-posta ve isim bilgileri haricinde, oluşturduğunuz içerikler (notlar, çizimler) sunucularımızda şifrelenmiş olarak saklanır.</p>
      <h3>Bilgi Paylaşımı</h3>
      <p>Kişisel verileriniz asla 3. şahıslarla reklam veya pazarlama amacıyla paylaşılmaz. Sadece hizmeti sunmak için gerekli altyapı sağlayıcıları ile teknik sınırlar dahilinde paylaşım yapılmaktadır.</p>
      <h3>Veri Saklama</h3>
      <p>Hesabınızı sildiğinizde, tüm verileriniz sunucularımızdan tamamen temizlenir.</p>
    `,
        terms: `
      <p>Live-Canvas hizmetlerini kullanarak aşağıdaki şartları kabul etmiş sayılırsınız:</p>
      <h3>Hizmet Kullanımı</h3>
      <p>Platformu yasa dışı amaçlarla kullanamazsınız. Oluşturduğunuz içeriklerin yasal sorumluluğu size aittir.</p>
      <h3>Hesap Güvenliği</h3>
      <p>Şifre güvenliğiniz sizin sorumluluğunuzdadır. Şüpheli durumlarda lütfen bizimle iletişime geçin.</p>
      <h3>Fikri Mülkiyet</h3>
      <p>Kendi oluşturduğunuz içeriklerin mülkiyeti size aittir. Live-Canvas platformunun tasarımı ve yazılımı ise tarafımıza aittir.</p>
      <h3>Uyuşmazlıklar</h3>
      <p>Herhangi bir sorun yaşanması durumunda öncelikli olarak dostane çözüm yolları aranacaktır.</p>
    `
    };

    app.innerHTML = `
    <div class="legal-page">
      <nav class="legal-nav">
        <button id="legal-back-btn" class="nav-btn">&larr; Geri Dön</button>
        <h1>${titles[type]}</h1>
      </nav>
      <div class="legal-content">
        ${content[type]}
      </div>
      <footer class="legal-footer">
        <p>&copy; 2026 Live-Canvas. Tüm hakları saklıdır.</p>
      </footer>
    </div>
  `;

    document.getElementById("legal-back-btn")?.addEventListener("click", onBack);
}
