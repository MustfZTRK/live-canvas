# Canvas Düzeltme Görev Listesi

**Tarih:** 25 Şubat 2026  
**Proje:** Live-Canvas  
**Durum:** Hazır

---

## 🎯 GÖREV 1: Embed Frame Kontrol Butonları Düzeltmesi

**Öncelik:** Kritik  
**Tahmini Süre:** 30 dakika  
**Dosyalar:** 
- `frontend/src/components/CanvasWorkspace.ts`
- `frontend/src/styles/canvas.css`

**Yapılacaklar:**
1. Embed item'lar için kontrol butonlarının her zaman görünür olması
2. CSS'te `.embed-item` için özel kural eklemek
3. Hover durumunda opacity artışı
4. iframe pointer-events yönetimini iyileştirmek

**Detaylar:**
```css
/* canvas.css - Eklenecek */
.canvas-item.embed-item .item-controls {
    display: flex !important;
    opacity: 0.8;
    background: rgba(15, 23, 42, 0.98);
}

.canvas-item.embed-item:hover .item-controls,
.canvas-item.embed-item.selected .item-controls {
    opacity: 1;
}

/* iframe'lerin item-controls'ü engellemesini önle */
.canvas-item.embed-item {
    position: relative;
}

.canvas-item.embed-item .item-controls {
    z-index: 1001;
}
```

**Test:**
- YouTube videosu ekle ve kontrolleri test et
- Figma embed ekle ve kontrolleri test et
- Spotify embed ekle ve kontrolleri test et

---

## 🎯 GÖREV 2: Renkli Çizimler Live-Stream Düzeltmesi

**Öncelik:** Kritik  
**Tahmini Süre:** 45 dakika  
**Dosyalar:** 
- `frontend/src/components/CanvasWorkspace.ts`

**Yapılacaklar:**
1. Drawing context state yönetimini iyileştirmek
2. Her çizim öncesi context'i save/restore kullanmak
3. strokeStyle'ın her seferinde doğru set edildiğinden emin olmak
4. globalCompositeOperation'ın doğru resetlendiğini kontrol etmek

**Detaylar:**
```typescript
// CanvasWorkspace.ts - Satır 237 civarı - Değiştirilecek
surface.addEventListener("mousedown", (e) => {
    // ... diğer kontroller
    
    if (!isDrawingMode || !ctx) return;
    isDrawingActive = true;
    const rect = surface.getBoundingClientRect();
    startX = (e.clientX - rect.left - panX) / scale; 
    startY = (e.clientY - rect.top - panY) / scale;
    
    // Context state'i kaydet
    ctx.save();
    
    ctx.beginPath(); 
    ctx.strokeStyle = currentColor; // Her seferinde set et
    ctx.lineWidth = Math.max(2, Math.min(10, 4 / scale)); // Min/max limit
    ctx.lineCap = "round";
    
    if (currentTool === "eraser") { 
        ctx.globalCompositeOperation = "destination-out"; 
        ctx.lineWidth = Math.max(10, Math.min(40, 30 / scale));
    } else { 
        ctx.globalCompositeOperation = "source-over"; 
    }
    
    ctx.moveTo(startX, startY);
    if (["rect", "circle", "arrow"].includes(currentTool)) {
        snapshot = ctx.getImageData(0, 0, worldSize, worldSize);
    }
});

// mouseup'ta restore ekle
window.addEventListener("mouseup", (e) => {
    if (isDrawingActive) { 
        isDrawingActive = false;
        if (ctx) ctx.restore(); // State'i geri yükle
        void save(true); 
    }
    // ... diğer kodlar
});
```

**Test:**
- İki tarayıcı penceresi aç
- Farklı renklerle çizim yap
- Diğer pencerede renklerin doğru görünüp görünmediğini kontrol et
- Eraser kullan ve sonra tekrar çizim yap

---

## 🎯 GÖREV 3: Canvas Ölçeklendirme ve Live-Stream Senkronizasyon

**Öncelik:** Kritik  
**Tahmini Süre:** 1 saat  
**Dosyalar:** 
- `frontend/src/components/CanvasWorkspace.ts`

**Yapılacaklar:**
1. Line width için min/max limitler eklemek
2. Drawing quality'yi artırmak (0.8 → 0.95)
3. Zoom seviyesine göre line width ayarlamak
4. Viewport merkezleme hesaplamasını kontrol etmek

**Detaylar:**
```typescript
// CanvasWorkspace.ts - Line width hesaplaması
const minLineWidth = 2;
const maxLineWidth = 10;
const baseLineWidth = 4;

// Pen için
ctx.lineWidth = Math.max(minLineWidth, Math.min(maxLineWidth, baseLineWidth / scale));

// Eraser için
const minEraserWidth = 10;
const maxEraserWidth = 40;
const baseEraserWidth = 30;
ctx.lineWidth = Math.max(minEraserWidth, Math.min(maxEraserWidth, baseEraserWidth / scale));

// Drawing quality artır - Satır 318
const drawing = drawingCanvas.toDataURL("image/png", 0.95); // 0.8 → 0.95

// Viewport merkezleme - Satır 883-887 kontrol et
if (surface) {
    const rect = surface.getBoundingClientRect();
    // Canvas'ı ekranın ortasına yerleştir
    panX = (rect.width - worldSize * scale) / 2;
    panY = (rect.height - worldSize * scale) / 2;
}
```

**Test:**
- Canvas'ı %10 zoom yap ve çiz
- Canvas'ı %500 zoom yap ve çiz
- İkinci tarayıcıda çizimlerin doğru boyutta görünüp görünmediğini kontrol et
- Farklı zoom seviyelerinde çizgi kalınlıklarını kontrol et

---

## 🎯 GÖREV 4: UI Tema Işıklandırması Aktif Etme

**Öncelik:** Yüksek  
**Tahmini Süre:** 15 dakika  
**Dosyalar:** 
- `frontend/src/components/ProjectDetail.ts` (Zaten var ✅)
- `frontend/src/styles/dashboard.css`

**Yapılacaklar:**
1. Tema butonlarının CSS stillerini kontrol etmek
2. Active state'in görünür olduğundan emin olmak
3. Canvas workspace'te tema değişikliğinin uygulandığını test etmek

**Detaylar:**
```css
/* dashboard.css - Kontrol edilecek/eklenecek */
.theme-toggle-compact {
    display: flex;
    gap: 0.25rem;
    background: rgba(255, 255, 255, 0.05);
    padding: 0.25rem;
    border-radius: 8px;
    border: 1px solid var(--border-pro);
}

.theme-btn {
    width: 32px;
    height: 32px;
    background: transparent;
    border: none;
    border-radius: 6px;
    color: #94a3b8;
    cursor: pointer;
    font-size: 1rem;
    transition: all 0.2s;
}

.theme-btn:hover {
    background: rgba(255, 255, 255, 0.1);
    color: white;
}

.theme-btn.active {
    background: var(--accent-pro);
    color: white;
    box-shadow: 0 0 8px rgba(99, 102, 241, 0.4);
}
```

**Not:** ProjectDetail.ts'te tema butonları zaten var ve çalışıyor. Sadece CSS stillerinin doğru olduğundan emin olunmalı.

**Test:**
- Canvas sayfasına git
- Tema butonlarının görünür olduğunu kontrol et
- Koyu tema seç - arka plan değişmeli
- Açık tema seç - arka plan değişmeli
- Otomatik tema seç - sistem temasına göre değişmeli

---

## 🎯 GÖREV 5: WebSocket Reconnection Logic

**Öncelik:** Yüksek  
**Tahmini Süre:** 45 dakika  
**Dosyalar:** 
- `frontend/src/components/CanvasWorkspace.ts`

**Yapılacaklar:**
1. WebSocket bağlantı kopması durumunda otomatik yeniden bağlanma
2. Reconnection attempt limiti (max 5)
3. Exponential backoff (2s, 4s, 8s, 16s, 32s)
4. Kullanıcıya bağlantı durumu bildirimi

**Detaylar:**
```typescript
// CanvasWorkspace.ts - WebSocket setup bölümü
let socket: WebSocket | null = null;
let reconnectAttempts = 0;
const maxReconnectAttempts = 5;
const reconnectDelay = 2000; // 2 saniye

function connectWebSocket() {
    try {
        socket = new WebSocket(wsUrl);
        
        socket.onopen = () => {
            reconnectAttempts = 0;
            console.log("✅ WebSocket bağlantısı kuruldu");
            if (syncStatus) {
                syncStatus.textContent = "Buluta Kaydedildi";
                syncStatus.style.color = "#4ade80";
            }
        };
        
        socket.onclose = (event) => {
            console.log("❌ WebSocket bağlantısı kapandı", event.code);
            if (syncStatus) {
                syncStatus.textContent = "Bağlantı Kesildi";
                syncStatus.style.color = "#ef4444";
            }
            
            // Otomatik yeniden bağlanma
            if (reconnectAttempts < maxReconnectAttempts) {
                reconnectAttempts++;
                const delay = reconnectDelay * Math.pow(2, reconnectAttempts - 1);
                console.log(`🔄 ${delay}ms sonra yeniden bağlanılacak (Deneme ${reconnectAttempts}/${maxReconnectAttempts})`);
                
                if (syncStatus) {
                    syncStatus.textContent = `Yeniden Bağlanıyor... (${reconnectAttempts}/${maxReconnectAttempts})`;
                    syncStatus.style.color = "#f59e0b";
                }
                
                setTimeout(() => connectWebSocket(), delay);
            } else {
                console.error("❌ Maksimum yeniden bağlanma denemesi aşıldı");
                if (syncStatus) {
                    syncStatus.textContent = "Bağlantı Başarısız";
                    syncStatus.style.color = "#ef4444";
                }
            }
        };
        
        socket.onerror = (error) => {
            console.error("❌ WebSocket hatası:", error);
        };
        
        socket.onmessage = async (event) => {
            // Mevcut onmessage kodu
            try {
                let data = event.data;
                if (data instanceof Blob) data = await data.text();
                const msg = JSON.parse(String(data));

                if (msg.type === "canvasData") {
                    items = msg.items;
                    if (msg.drawing && drawingCanvas) {
                        const ctx = drawingCanvas.getContext("2d");
                        const img = new Image();
                        img.onload = () => { 
                            if (ctx) { 
                                ctx.clearRect(0, 0, worldSize, worldSize); 
                                ctx.drawImage(img, 0, 0, worldSize, worldSize); 
                            } 
                        };
                        img.src = msg.drawing;
                    }
                    renderItems();
                } else if (msg.type === "presence") {
                    updatePresence(msg);
                }
            } catch (e) {
                console.error("WebSocket mesaj parse hatası:", e);
            }
        };
    } catch (e) {
        console.error("WebSocket oluşturma hatası:", e);
    }
}

// İlk bağlantıyı kur
connectWebSocket();
```

**Test:**
- Canvas'ı aç
- Network tab'ı aç ve WebSocket bağlantısını kes
- Otomatik yeniden bağlanmayı gözlemle
- Sync status mesajlarını kontrol et

---

## 🎯 GÖREV 6: Drawing Context State Yönetimi İyileştirmesi

**Öncelik:** Orta  
**Tahmini Süre:** 30 dakika  
**Dosyalar:** 
- `frontend/src/components/CanvasWorkspace.ts`

**Yapılacaklar:**
1. Tool değişiminde context state'ini temizlemek
2. save/restore kullanarak state izolasyonu sağlamak
3. Her çizim işlemi için temiz bir context state'i

**Detaylar:**
```typescript
// Tool seçim fonksiyonu - selectT
const selectT = (t: string) => {
    currentTool = t; 
    isDrawingMode = !["hand", "sticker", "lasso"].includes(t);
    
    // Context state'ini resetle
    if (drawingCanvas && ctx) {
        ctx.globalCompositeOperation = "source-over";
        ctx.strokeStyle = currentColor;
        ctx.lineWidth = Math.max(2, Math.min(10, 4 / scale));
    }
    
    workspace.querySelectorAll(".tool-item").forEach(b => b.classList.remove("active"));
    workspace.querySelector(`#${t === "pen" ? "toggle-pen" : (t === "lasso" ? "tool-lasso" : "tool-" + t)}`)?.classList.add("active");
    surface.style.cursor = t === "hand" ? "grab" : "crosshair";
    workspace.querySelector("#sticker-panel")?.classList.toggle("hidden", t !== "sticker");
};
```

**Test:**
- Eraser kullan
- Pen'e geç ve çiz
- Rengin doğru olduğunu kontrol et
- Farklı tool'lar arasında geçiş yap

---

## 🎯 GÖREV 7: Sticker Pozisyon Testi ve Düzeltmesi

**Öncelik:** Düşük  
**Tahmini Süre:** 15 dakika  
**Dosyalar:** 
- `frontend/src/components/CanvasWorkspace.ts`

**Yapılacaklar:**
1. Sticker ekleme pozisyonunu test etmek
2. Viewport center hesaplamasının doğru olduğunu doğrulamak
3. Gerekirse düzeltme yapmak

**Test:**
- Farklı zoom seviyelerinde sticker ekle
- Farklı pan pozisyonlarında sticker ekle
- Sticker'ın her zaman görünür alanda eklendiğini kontrol et

---

## 🎯 GÖREV 8: Initial Load Duplicate Kontrolü

**Öncelik:** Düşük  
**Tahmini Süre:** 20 dakika  
**Dosyalar:** 
- `frontend/src/components/CanvasWorkspace.ts`

**Yapılacaklar:**
1. WebSocket'ten gelen ilk `canvasData` mesajını kontrol etmek
2. Initial load ile duplicate olup olmadığını test etmek
3. Gerekirse initial load'u WebSocket'ten sonra yapmak

**Detaylar:**
```typescript
// WebSocket bağlantısı kurulduktan sonra initial load
let isInitialLoadDone = false;

socket.onmessage = async (event) => {
    // ... parse kodu
    
    if (msg.type === "canvasData") {
        items = msg.items;
        if (msg.drawing && drawingCanvas) {
            // ... drawing load
        }
        renderItems();
        isInitialLoadDone = true;
    }
    // ...
};

// Initial load'u sadece WebSocket bağlantısı yoksa yap
if (!socket || socket.readyState !== WebSocket.OPEN) {
    renderItems();
    // ... drawing load
}
```

---

## 📊 GÖREV ÖZETİ

| Görev | Öncelik | Süre | Durum |
|-------|---------|------|-------|
| 1. Embed Frame Kontrolleri | Kritik | 30 dk | ⏳ Bekliyor |
| 2. Renkli Çizimler | Kritik | 45 dk | ⏳ Bekliyor |
| 3. Canvas Ölçeklendirme | Kritik | 1 saat | ⏳ Bekliyor |
| 4. UI Tema Işıklandırması | Yüksek | 15 dk | ⏳ Bekliyor |
| 5. WebSocket Reconnection | Yüksek | 45 dk | ⏳ Bekliyor |
| 6. Context State Yönetimi | Orta | 30 dk | ⏳ Bekliyor |
| 7. Sticker Pozisyon Test | Düşük | 15 dk | ⏳ Bekliyor |
| 8. Initial Load Duplicate | Düşük | 20 dk | ⏳ Bekliyor |

**Toplam Tahmini Süre:** 4 saat 20 dakika

---

## 🚀 UYGULAMA SIRASI

### Aşama 1: Kritik Düzeltmeler (2 saat 15 dk)
1. Embed Frame Kontrolleri (30 dk)
2. Renkli Çizimler (45 dk)
3. Canvas Ölçeklendirme (1 saat)

### Aşama 2: Yüksek Öncelikli (1 saat)
4. UI Tema Işıklandırması (15 dk)
5. WebSocket Reconnection (45 dk)

### Aşama 3: İyileştirmeler (1 saat 5 dk)
6. Context State Yönetimi (30 dk)
7. Sticker Pozisyon Test (15 dk)
8. Initial Load Duplicate (20 dk)

---

## ✅ TAMAMLANMA KRİTERLERİ

### Görev 1
- [ ] YouTube embed'leri için kontroller görünüyor
- [ ] Figma embed'leri için kontroller görünüyor
- [ ] Spotify embed'leri için kontroller görünüyor
- [ ] Kontrol butonları çalışıyor (taşıma, silme)

### Görev 2
- [ ] Kırmızı çizim live-stream'de kırmızı görünüyor
- [ ] Mavi çizim live-stream'de mavi görünüyor
- [ ] Eraser'dan sonra çizim rengi korunuyor
- [ ] Farklı tool'lar arası geçişte renk korunuyor

### Görev 3
- [ ] %10 zoom'da çizgi kalınlığı uygun
- [ ] %500 zoom'da çizgi kalınlığı uygun
- [ ] Live-stream'de çizimler doğru boyutta
- [ ] Drawing quality yüksek (net görünüm)

### Görev 4
- [ ] Tema butonları görünüyor
- [ ] Koyu tema çalışıyor
- [ ] Açık tema çalışıyor
- [ ] Otomatik tema çalışıyor

### Görev 5
- [ ] WebSocket kopunca otomatik yeniden bağlanıyor
- [ ] Sync status mesajları doğru
- [ ] Maksimum deneme sonrası hata mesajı

### Görev 6
- [ ] Tool değişiminde context temiz
- [ ] Eraser'dan sonra çizim normal
- [ ] Renk değişimleri doğru

### Görev 7
- [ ] Sticker'lar görünür alanda ekleniyor
- [ ] Farklı zoom'larda pozisyon doğru

### Görev 8
- [ ] Duplicate load yok
- [ ] Initial load hızlı
- [ ] WebSocket sync çalışıyor

---

## 📝 NOTLAR

- Her görev tamamlandıktan sonra test edilmeli
- Test sonuçları dokümante edilmeli
- Sorun çıkarsa görev listesi güncellenm eli
- Tüm değişiklikler git'e commit edilmeli
- Her aşama sonrası kullanıcı testi yapılmalı
