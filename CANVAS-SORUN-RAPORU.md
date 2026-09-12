# Canvas Sorun Analizi ve Çözüm Raporu

**Tarih:** 25 Şubat 2026  
**Proje:** Live-Canvas  
**Analiz Eden:** Kiro AI

---

## 📋 İSTENEN SORUNLAR

### 1. ❌ Embed Frame Kontrol Butonları Eksik
**Durum:** SORUN TESPİT EDİLDİ  
**Açıklama:** Canvas'a eklenen dış kaynaklı pencereler (YouTube, Figma, Spotify iframe'leri) için taşıma ve silme butonları gizleniyor.

**Mevcut Durum:**
- `item-controls` div'i tüm item'lara ekleniyor
- Ancak `.embed-item` için özel CSS kuralı yok
- Hover ve selected durumlarında kontroller görünüyor ANCAK iframe'ler üzerinde hover çalışmıyor

**Sorun Nedeni:**
```css
.canvas-item.embed-item .item-content {
    pointer-events: none;
}
```
Bu kural iframe'lerin pointer event'lerini engelliyor, ancak kontrollerin görünmesini de engelliyor.

**Çözüm:**
- Embed item'lar için kontrollerin her zaman görünür olması
- Veya embed item border'ına hover olduğunda kontrollerin görünmesi
- iframe pointer-events yönetimini iyileştirme

---

### 2. ❌ Renkli Çizimler Live-Stream'e Aktarılmıyor
**Durum:** SORUN TESPİT EDİLDİ  
**Açıklama:** Canvas'ta yapılan renkli çizimler WebSocket üzerinden diğer kullanıcılara aktarılmıyor.

**Kod İncelemesi:**
```typescript
// Satır 237-238: Drawing context
ctx.beginPath(); 
ctx.strokeStyle = currentColor; // ✅ Renk set ediliyor
ctx.lineWidth = 4 / scale; 
ctx.lineCap = "round";
```

```typescript
// Satır 318-319: Save fonksiyonu
const drawing = drawingCanvas.toDataURL("image/png", 0.8);
await api.canvases.update(project.id, canvas.id, { items, drawing });
socket?.send(JSON.stringify({ type: "canvasData", items, drawing }));
```

**Sorun Nedeni:**
- Drawing canvas'ı PNG olarak kaydediliyor ✅
- WebSocket'e gönderiliyor ✅
- ANCAK: Her çizim sonrası `save()` çağrılıyor mu kontrol edilmeli
- `mouseup` event'inde `save(true)` çağrılıyor ✅

**Olası Sorun:**
- Canvas context'te `strokeStyle` her çizim öncesi set edilmiyor olabilir
- Eraser mode'dan sonra `globalCompositeOperation` resetlenmemiş olabilir

**Test Gerekli:** Farklı renklerle çizim yapıp WebSocket mesajlarını kontrol etmek gerekiyor.

---

### 3. ❌ Canvas Ölçeklendirme ve Live-Stream Senkronizasyon Sorunu
**Durum:** KRİTİK SORUN TESPİT EDİLDİ  
**Açıklama:** Sonsuz canvas'ta çizim alanı kısıtlı ve live-stream'de görüntülenen alan daha da kısıtlı.

**Kod İncelemesi:**
```typescript
// Satır 206: World size
const worldSize = 8000; // ✅ Büyük alan

// Satır 234-237: Canvas boyutlandırma
drawingCanvas.width = worldSize; 
drawingCanvas.height = worldSize;
viewport.style.width = `${worldSize}px`;
viewport.style.height = `${worldSize}px`;
```

**Sorun 1: Drawing Render**
```typescript
// Satır 267-275: WebSocket'ten gelen drawing render
const img = new Image();
img.onload = () => { 
    if (ctx) { 
        ctx.clearRect(0, 0, worldSize, worldSize); 
        ctx.drawImage(img, 0, 0, worldSize, worldSize); // ✅ Doğru boyut
    } 
};
```

**Sorun 2: Drawing Koordinatları**
```typescript
// Satır 241-242: Mouse koordinatları
startX = (e.clientX - rect.left - panX) / scale; 
startY = (e.clientY - rect.top - panY) / scale;
```

**Tespit Edilen Sorunlar:**
1. ✅ Canvas boyutu doğru (8000x8000)
2. ✅ Viewport boyutu doğru
3. ✅ Drawing render boyutu doğru
4. ⚠️ **SORUN:** Initial viewport pozisyonu merkezlenmiş (satır 883-887)
5. ⚠️ **SORUN:** Drawing quality 0.8 - daha yüksek olabilir
6. ⚠️ **SORUN:** Line width scale'e bağlı: `4 / scale` - zoom out yapınca çizgiler çok ince olabilir

**Çözüm:**
- Line width'i sabit tutmak veya minimum değer belirlemek
- Drawing quality'yi 0.95'e çıkarmak
- Viewport merkezleme hesaplamasını kontrol etmek

---

### 4. ❌ Canvas Sayfasında UI Tema Işıklandırması Aktif Değil
**Durum:** SORUN TESPİT EDİLDİ  
**Açıklama:** Canvas workspace'te tema değiştirme butonları çalışmıyor veya tema uygulanmıyor.

**Kod İncelemesi:**

**main.ts:**
```typescript
// Satır 24-42: createThemeToggle fonksiyonu tanımlı
function createThemeToggle() {
  const toggle = document.createElement('div');
  toggle.className = 'theme-toggle-enhanced';
  // ... butonlar oluşturuluyor
  document.body.appendChild(toggle); // ✅ Body'ye ekleniyor
}
```

**SORUN:** `createThemeToggle()` fonksiyonu hiçbir yerde çağrılmıyor! ❌

**ProjectDetail.ts İncelemesi Gerekli:**
- Canvas workspace render edildiğinde tema butonları ekleniyor mu?
- Header'da tema toggle var mı?

**Çözüm:**
- `init()` fonksiyonunda `createThemeToggle()` çağrılmalı
- Veya ProjectDetail component'inde tema butonları eklenmeli

---

## 🔍 EK TESPİT EDİLEN SORUNLAR

### 5. ⚠️ Embed Item Drag Sorunu
**Durum:** POTANSIYEL SORUN  
**Açıklama:** Embed item'ların iframe'leri drag sırasında mouse event'lerini yakalayabilir.

**Mevcut Çözüm:**
```typescript
// Satır 471-474: Drag başlangıcında iframe'ler disable ediliyor
document.querySelectorAll('iframe').forEach(iframe => {
    (iframe as HTMLElement).style.pointerEvents = 'none';
});
```

```typescript
// Satır 656-660: Drag bitişinde iframe'ler enable ediliyor
document.querySelectorAll('iframe').forEach(iframe => {
    (iframe as HTMLElement).style.pointerEvents = '';
});
```

**Sorun:** CSS'te `.canvas-item.embed-item .item-content` için `pointer-events: none` var, bu çelişiyor.

---

### 6. ⚠️ Sticker Taşıma Pozisyon Hesabı
**Durum:** DÜZELTME GEREKLİ  
**Açıklama:** Sticker ekleme viewport center'a göre hesaplanıyor, ancak surface rect kullanılıyor.

```typescript
// Satır 730-738: Sticker ekleme
if (surface) {
    const rect = surface.getBoundingClientRect();
    const centerX = (rect.width / 2 - panX) / scale;
    const centerY = (rect.height / 2 - panY) / scale;
    items.push({ id: crypto.randomUUID(), x: centerX, y: centerY, text: emoji, type: "note", color: "transparent" });
}
```

**Sorun:** Bu hesaplama doğru görünüyor, ancak test edilmeli.

---

### 7. ⚠️ Drawing Context State Yönetimi
**Durum:** İYİLEŞTİRME GEREKLİ  
**Açıklama:** Drawing context'in state'i (strokeStyle, globalCompositeOperation) her tool değişiminde resetlenmiyor.

```typescript
// Satır 237-244: Drawing başlangıcı
ctx.beginPath(); 
ctx.strokeStyle = currentColor; // Her seferinde set ediliyor ✅
ctx.lineWidth = 4 / scale; 
ctx.lineCap = "round";
if (currentTool === "eraser") { 
    ctx.globalCompositeOperation = "destination-out"; 
    ctx.lineWidth = 30 / scale; 
} else { 
    ctx.globalCompositeOperation = "source-over"; 
}
```

**Sorun:** Eraser'dan sonra başka tool'a geçildiğinde `globalCompositeOperation` resetleniyor ✅

---

### 8. ⚠️ Zoom ve Line Width İlişkisi
**Durum:** KULLANICI DENEYİMİ SORUNU  
**Açıklama:** Zoom out yapıldığında çizgi kalınlığı çok ince oluyor.

```typescript
ctx.lineWidth = 4 / scale; // Scale 0.1 olursa lineWidth = 40 olur (çok kalın)
                           // Scale 5 olursa lineWidth = 0.8 olur (çok ince)
```

**Çözüm:** Minimum ve maksimum line width belirlemek:
```typescript
ctx.lineWidth = Math.max(2, Math.min(10, 4 / scale));
```

---

### 9. ⚠️ WebSocket Reconnection Yok
**Durum:** HATA YÖNETİMİ EKSİK  
**Açıklama:** WebSocket bağlantısı koptuğunda otomatik yeniden bağlanma yok.

```typescript
// Satır 257-276: WebSocket setup
socket = new WebSocket(wsUrl);
socket.onmessage = async (event) => { ... };
// onclose, onerror handler'ları yok ❌
```

**Çözüm:** Reconnection logic eklemek gerekiyor.

---

### 10. ⚠️ Canvas Data Initial Load
**Durum:** SENKRONIZASYON SORUNU  
**Açıklama:** Sayfa yüklendiğinde mevcut drawing ve items yükleniyor mu?

```typescript
// Satır 883-895: Initial load
renderItems(); 
// ... viewport merkezleme
updateViewport();

// Drawing yükleme
if (canvas.data?.drawing && drawingCanvas) {
    const ctx = drawingCanvas.getContext("2d");
    const img = new Image();
    img.onload = () => {
        if (ctx) {
            ctx.clearRect(0, 0, worldSize, worldSize);
            ctx.drawImage(img, 0, 0, worldSize, worldSize);
        }
    };
    img.src = canvas.data.drawing;
}
```

**Durum:** ✅ Initial load var, ancak WebSocket'ten de `canvasData` mesajı geliyor (satır 266), bu duplicate olabilir.

---

## 📊 ÖNCELİK SIRASI

### Kritik (Hemen Çözülmeli)
1. **UI Tema Işıklandırması** - `createThemeToggle()` çağrılmıyor
2. **Renkli Çizimler Live-Stream** - Context state yönetimi
3. **Canvas Ölçeklendirme** - Line width ve zoom ilişkisi

### Yüksek (Yakında Çözülmeli)
4. **Embed Frame Kontrolleri** - Hover ve pointer-events yönetimi
5. **Drawing Quality** - 0.8 → 0.95
6. **WebSocket Reconnection** - Hata yönetimi

### Orta (İyileştirme)
7. **Line Width Limits** - Min/max değerler
8. **Sticker Pozisyon** - Test edilmeli
9. **Initial Load Duplicate** - WebSocket ve canvas.data senkronizasyonu

---

## 🛠️ ÇÖZÜM ÖNERİLERİ

### 1. Embed Frame Kontrolleri
```typescript
// CanvasWorkspace.ts - renderItems() içinde
if (item.type === "link" || item.type === "embed") {
    div.classList.add("embed-item");
    // Kontrollerin her zaman görünür olması için
    if (canEdit) {
        div.classList.add("show-controls-always");
    }
}
```

```css
/* canvas.css */
.canvas-item.embed-item.show-controls-always .item-controls {
    display: flex !important;
    opacity: 0.7;
}

.canvas-item.embed-item.show-controls-always:hover .item-controls {
    opacity: 1;
}
```

### 2. Renkli Çizimler
```typescript
// Her çizim başlangıcında context'i resetle
ctx.save(); // State'i kaydet
ctx.beginPath(); 
ctx.strokeStyle = currentColor;
ctx.lineWidth = Math.max(2, Math.min(10, 4 / scale));
ctx.lineCap = "round";
ctx.globalCompositeOperation = currentTool === "eraser" ? "destination-out" : "source-over";
// ... çizim
ctx.restore(); // State'i geri yükle
```

### 3. Canvas Ölçeklendirme
```typescript
// Drawing quality artır
const drawing = drawingCanvas.toDataURL("image/png", 0.95);

// Line width limitleri
const minLineWidth = 2;
const maxLineWidth = 10;
const baseLineWidth = 4;
ctx.lineWidth = Math.max(minLineWidth, Math.min(maxLineWidth, baseLineWidth / scale));
```

### 4. UI Tema Işıklandırması
```typescript
// main.ts - init() fonksiyonunda
function init() {
  if (!app) return;

  renderCookieConsent();
  createThemeToggle(); // ✅ Ekle
  
  // ... geri kalan kod
}
```

### 5. WebSocket Reconnection
```typescript
let reconnectAttempts = 0;
const maxReconnectAttempts = 5;

function connectWebSocket() {
    socket = new WebSocket(wsUrl);
    
    socket.onopen = () => {
        reconnectAttempts = 0;
        console.log("WebSocket connected");
    };
    
    socket.onclose = () => {
        if (reconnectAttempts < maxReconnectAttempts) {
            reconnectAttempts++;
            setTimeout(() => connectWebSocket(), 2000 * reconnectAttempts);
        }
    };
    
    socket.onerror = (error) => {
        console.error("WebSocket error:", error);
    };
    
    socket.onmessage = async (event) => { ... };
}

connectWebSocket();
```

---

## 📝 TEST PLANI

### Test 1: Embed Frame Kontrolleri
1. Canvas'a YouTube videosu ekle
2. Mouse'u video üzerine getir
3. Kontrol butonlarının görünüp görünmediğini kontrol et
4. Taşıma butonuna tıkla ve taşı
5. Silme butonuna tıkla ve sil

### Test 2: Renkli Çizimler
1. İki tarayıcı penceresi aç (aynı canvas)
2. Birinci pencerede kırmızı renk seç ve çiz
3. İkinci pencerede çizimin kırmızı görünüp görünmediğini kontrol et
4. Farklı renklerle tekrarla

### Test 3: Canvas Ölçeklendirme
1. Canvas'ı zoom out yap (%10)
2. Çizim yap, çizgi kalınlığını kontrol et
3. Canvas'ı zoom in yap (%500)
4. Çizim yap, çizgi kalınlığını kontrol et
5. İkinci tarayıcıda çizimlerin doğru görünüp görünmediğini kontrol et

### Test 4: UI Tema
1. Canvas sayfasına git
2. Tema değiştirme butonlarının görünüp görünmediğini kontrol et
3. Koyu/Açık/Otomatik tema değiştir
4. Tema değişikliğinin uygulanıp uygulanmadığını kontrol et

---

## 📈 SONUÇ

**Toplam Tespit Edilen Sorun:** 10  
**Kritik:** 3  
**Yüksek:** 3  
**Orta:** 4  

**Tahmini Düzeltme Süresi:** 3-4 saat  
**Öncelikli Düzeltmeler:** 1, 2, 3, 4

**Genel Değerlendirme:**  
Proje genel olarak iyi yapılandırılmış. Ana sorunlar UI tema entegrasyonu, çizim context yönetimi ve embed item kontrolleri. WebSocket senkronizasyonu çalışıyor ancak reconnection logic eksik. Canvas ölçeklendirme mantığı doğru ancak line width yönetimi iyileştirilebilir.
