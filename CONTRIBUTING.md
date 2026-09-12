# Katkıda Bulunma Rehberi

Live-Canvas projesine katkıda bulunmak istediğiniz için teşekkürler! 🎉

## 🚀 Başlarken

1. **Repository'yi Fork Edin**
   ```bash
   # GitHub'da "Fork" butonuna tıklayın
   ```

2. **Yerel Kopyanızı Oluşturun**
   ```bash
   git clone https://github.com/YOUR-USERNAME/live-canvas.git
   cd live-canvas
   ```

3. **Bağımlılıkları Yükleyin**
   ```bash
   # Backend
   cd backend
   npm install
   
   # Frontend
   cd ../frontend
   npm install
   ```

4. **Geliştirme Sunucularını Başlatın**
   ```bash
   # Backend (Terminal 1)
   cd backend
   npm run dev
   
   # Frontend (Terminal 2)
   cd frontend
   npm run dev
   ```

## 📝 Geliştirme Süreci

### Branch Oluşturma

```bash
git checkout -b feature/amazing-feature
# veya
git checkout -b fix/bug-description
```

### Branch İsimlendirme Kuralları

- `feature/` - Yeni özellikler için
- `fix/` - Bug düzeltmeleri için
- `docs/` - Dokümantasyon güncellemeleri için
- `refactor/` - Kod iyileştirmeleri için
- `test/` - Test eklemeleri için
- `style/` - Stil değişiklikleri için

### Commit Mesajları

Anlamlı commit mesajları yazın:

```bash
# İyi örnekler
git commit -m "feat: Add undo/redo functionality"
git commit -m "fix: Resolve WebSocket connection issue"
git commit -m "docs: Update API documentation"

# Kötü örnekler
git commit -m "update"
git commit -m "fix bug"
git commit -m "changes"
```

### Commit Mesaj Formatı

```
<type>: <subject>

<body> (opsiyonel)

<footer> (opsiyonel)
```

**Types:**
- `feat`: Yeni özellik
- `fix`: Bug düzeltmesi
- `docs`: Dokümantasyon
- `style`: Kod formatı (mantık değişikliği yok)
- `refactor`: Kod iyileştirmesi
- `test`: Test eklemeleri
- `chore`: Build/config değişiklikleri

## 🎨 Kod Standartları

### TypeScript

```typescript
// İyi
interface User {
  id: string;
  name: string;
  email: string;
}

function getUserById(id: string): User | null {
  // implementation
}

// Kötü
function getUser(x: any): any {
  // implementation
}
```

### Naming Conventions

- **Variables/Functions**: camelCase (`userName`, `getUserData`)
- **Classes/Interfaces**: PascalCase (`UserManager`, `CanvasItem`)
- **Constants**: UPPER_SNAKE_CASE (`MAX_ITEMS`, `API_BASE_URL`)
- **Files**: kebab-case (`user-manager.ts`, `canvas-workspace.ts`)

### Code Style

- 2 spaces indentation
- Semicolons kullanın
- Single quotes tercih edin
- Trailing commas kullanın
- Arrow functions tercih edin

```typescript
// İyi
const items = [
  { id: '1', name: 'Item 1' },
  { id: '2', name: 'Item 2' },
];

const processItem = (item: Item): void => {
  console.log(item.name);
};

// Kötü
const items = [
  { id: "1", name: "Item 1" },
  { id: "2", name: "Item 2" }
]

function processItem(item) {
  console.log(item.name)
}
```

## 🧪 Testing

Yeni özellikler eklerken test yazmayı unutmayın:

```typescript
// Örnek test yapısı
describe('HistoryManager', () => {
  it('should add state to history', () => {
    const history = new HistoryManager();
    history.push({ items: [] });
    expect(history.canUndo()).toBe(true);
  });
});
```

## 📚 Dokümantasyon

- Yeni özellikler için README'yi güncelleyin
- API değişiklikleri için API.md'yi güncelleyin
- Önemli değişiklikler için CHANGELOG.md'yi güncelleyin
- Karmaşık fonksiyonlar için JSDoc yorumları ekleyin

```typescript
/**
 * Kullanıcıyı ID'ye göre getirir
 * @param id - Kullanıcı ID'si
 * @returns Kullanıcı objesi veya null
 */
function getUserById(id: string): User | null {
  // implementation
}
```

## 🐛 Bug Raporlama

Bug bulduğunuzda lütfen şunları ekleyin:

1. **Açıklama**: Bug'ın ne olduğu
2. **Adımlar**: Bug'ı nasıl tekrar oluşturabiliriz
3. **Beklenen Davranış**: Ne olması gerekiyordu
4. **Gerçek Davranış**: Ne oldu
5. **Ekran Görüntüleri**: Varsa
6. **Ortam**: Browser, OS, versiyon bilgileri

## ✨ Özellik İstekleri

Yeni özellik önerirken:

1. **Kullanım Senaryosu**: Özellik neden gerekli
2. **Önerilen Çözüm**: Nasıl çalışmalı
3. **Alternatifler**: Başka çözümler düşündünüz mü
4. **Mockup/Sketch**: Varsa görsel tasarım

## 🔍 Pull Request Süreci

1. **Değişikliklerinizi Commit Edin**
   ```bash
   git add .
   git commit -m "feat: Add amazing feature"
   ```

2. **Branch'inizi Push Edin**
   ```bash
   git push origin feature/amazing-feature
   ```

3. **Pull Request Oluşturun**
   - GitHub'da repository'nize gidin
   - "Pull Request" butonuna tıklayın
   - Değişikliklerinizi açıklayın
   - Screenshots ekleyin (UI değişiklikleri için)

4. **PR Checklist**
   - [ ] Kod çalışıyor ve test edildi
   - [ ] Dokümantasyon güncellendi
   - [ ] Commit mesajları anlamlı
   - [ ] Kod standartlarına uygun
   - [ ] Conflict yok

## 📋 PR Template

```markdown
## Değişiklik Türü
- [ ] Bug fix
- [ ] Yeni özellik
- [ ] Breaking change
- [ ] Dokümantasyon

## Açıklama
Bu PR'da neler değişti?

## Test Edildi mi?
- [ ] Evet
- [ ] Hayır

## Screenshots (varsa)
[Ekran görüntüleri ekleyin]

## Checklist
- [ ] Kod çalışıyor
- [ ] Dokümantasyon güncellendi
- [ ] Test edildi
```

## 🎯 Öncelikli Alanlar

Katkıda bulunabileceğiniz alanlar:

### Yüksek Öncelik
- 🐛 Bug düzeltmeleri
- 📱 Mobil responsive iyileştirmeleri
- ⚡ Performans optimizasyonları
- 🔒 Güvenlik iyileştirmeleri

### Orta Öncelik
- ✨ Yeni özellikler
- 🎨 UI/UX iyileştirmeleri
- 📚 Dokümantasyon
- 🧪 Test coverage

### Düşük Öncelik
- 🎭 Tema özelleştirmeleri
- 🌍 Çoklu dil desteği
- 📊 Analytics
- 🔌 Entegrasyonlar

## 💬 İletişim

- **Issues**: GitHub Issues kullanın
- **Discussions**: GitHub Discussions kullanın
- **Email**: Acil durumlar için

## 📜 Lisans

Katkıda bulunarak, katkılarınızın MIT lisansı altında lisanslanmasını kabul etmiş olursunuz.

## 🙏 Teşekkürler

Katkılarınız için teşekkür ederiz! Her katkı, Live-Canvas'ı daha iyi hale getirir. 🚀
