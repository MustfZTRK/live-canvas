# Live Canvas — Gerçek Zamanlı İşbirlikçi Tuval

> GitHub: https://github.com/MustfZTRK/live-canvas | Canlı: https://canvas.mustafabuilds.com

## TR Türkçe

Ekiplerin aynı panoda eş zamanlı çizim, yapışkan not ve beyin fırtınası yaptığı işbirliği uygulaması. JWT korumalı Express API (port 4000) + istemci; YouTube/GitHub/Spotify gömme, canlı imleçler, rol bazlı yetki ve girişsiz izleme bağlantısı sunar. Tam API belgesi: `API.md`; kurulum: `DEPLOYMENT.md`.

### Özellikler
- Gerçek zamanlı ortak çizim ve yapışkan notlar
- Canlı imleçler + giriş gerektirmeyen izleme bağlantısı
- İçerik gömme (YouTube, GitHub, Spotify)
- Rol bazlı yetkilendirme, JWT oturumları
- Zengin belge seti: API, DEPLOYMENT, CHANGELOG, CONTRIBUTING

### Kurulum
```bash
# backend
cd backend && npm install
cp .env.example .env   # JWT_SECRET yazın
npm run dev            # http://127.0.0.1:4000
# frontend: ayrı uçta Vite arayüzü çalıştırın
```

### API
Tam liste için `API.md` dosyasına bakın (kayıt/giriş: `POST /auth/register`, `POST /auth/login`; istek başlığı `Authorization: Bearer <token>`).

> Not: Gerçek anahtarlar repoya **dahil değildir**. `JWT_SECRET` için güçlü bir değer yazın.

---

## EN English

Collaboration app where teams draw, stick notes and brainstorm on one board in realtime. JWT-secured Express API (port 4000) + client; YouTube/GitHub/Spotify embeds, live cursors, role-based permissions and no-login watch links. Full API docs: `API.md`; setup: `DEPLOYMENT.md`.

### Features
- Realtime collaborative drawing and sticky notes
- Live cursors + no-login watch links
- Content embeds (YouTube, GitHub, Spotify)
- Role-based permissions, JWT sessions
- Rich docs: API, DEPLOYMENT, CHANGELOG, CONTRIBUTING

### Installation
```bash
# backend
cd backend && npm install
cp .env.example .env   # set JWT_SECRET
npm run dev            # http://127.0.0.1:4000
# frontend: run the Vite UI in a separate terminal
```

### API
See `API.md` for the full list (register/login: `POST /auth/register`, `POST /auth/login`; header `Authorization: Bearer <token>`).

> Note: Real secrets are **not** included. Set a strong `JWT_SECRET`.

---

## Lisans / License

MIT — dilediğiniz gibi kullanın. / Use freely under MIT.
