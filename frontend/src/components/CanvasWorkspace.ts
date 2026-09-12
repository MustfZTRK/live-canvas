import { api } from "../api/client";
import { getEmbedInfo } from "../utils/embed";
import { HistoryManager } from "../utils/history";
import type { AuthUser, Project, CanvasInfo, CanvasItem } from "../types";

export function renderCanvasWorkspace(user: AuthUser, project: Project, canvas: CanvasInfo) {
    const workspace = document.querySelector<HTMLDivElement>("#canvas-workspace");
    if (!workspace) return;

    const membership = project.members.find(m => m.userId === user.id);
    const canEdit = membership && (membership.role === "owner" || membership.role === "editor");

    workspace.innerHTML = `
    <!-- Top Modern Header -->
    <div class="canvas-top-bar ${!canEdit ? 'viewer-mode' : ''}">
      <div class="top-bar-left">
        <div class="canvas-info">
          <div class="canvas-icon-box">🎨</div>
          <div>
            <h3 class="editable-title">${canvas.name}</h3>
            <div class="canvas-status-group">
                <span class="canvas-status-badge">● Canlı</span>
                ${canEdit ? '<span id="sync-status" class="sync-status">Buluta Kaydedildi</span>' : '<span class="viewer-badge">👁️ İzleme Modu</span>'}
            </div>
          </div>
        </div>
      </div>

      <div class="top-bar-center">
        ${canEdit ? `
        <div class="search-container-box">
            <input type="text" id="canvas-search" placeholder="Notlarda ara... 🔍" class="search-input-pro" />
        </div>
        ` : ''}
        <div class="active-users-stack" id="active-users-list">
          <div class="user-avatar self" title="${user.name} (Siz)">${user.name[0].toUpperCase()}</div>
        </div>
      </div>

      <div class="top-bar-right">
        ${canEdit ? `
        <div class="mode-toggles">
            <button id="toggle-snap" class="mode-btn" title="Izgaraya Yapış">🧲</button>
            <button id="toggle-follow" class="mode-btn" title="Takip Modu">🎯</button>
            <button id="toggle-right-panel" class="mode-btn" title="Araçlar Paneli">🛠️</button>
        </div>
        <div class="v-divider"></div>
        <button id="export-png" class="pro-btn secondary">🖼️ PNG</button>
        <button id="export-jpeg" class="pro-btn secondary">📸 JPEG</button>
        ` : ''}
        <button id="share-canvas" class="pro-btn primary">🔗 Paylaş</button>
        <div class="v-divider"></div>
        <button id="toggle-fullscreen" class="icon-btn" title="Tam Ekran">⛶</button>
      </div>
    </div>

    <div class="canvas-layout ${!canEdit ? 'viewer-mode' : ''}">
        ${canEdit ? `
        <!-- Floating Left Toolbar -->
        <aside class="floating-toolbar main-tools">
            <button id="tool-hand" class="tool-item" title="El (Pan) [H]">🖐️</button>
            <div class="h-divider"></div>
            <button id="toggle-pen" class="tool-item active" title="Kalem [P]">🖌️</button>
            <button id="tool-eraser" class="tool-item" title="Silgi [E]">🧽</button>
            <div class="h-divider"></div>
            <button id="tool-rect" class="tool-item" title="Dikdörtgen [R]">🟦</button>
            <button id="tool-circle" class="tool-item" title="Daire [O]">⭕</button>
            <button id="tool-arrow" class="tool-item" title="Ok [A]">➡️</button>
            <div class="h-divider"></div>
            <button id="tool-sticker" class="tool-item" title="Stickers [S]">✨</button>
            <button id="tool-lasso" class="tool-item" title="Çoklu Seçim [L]">🎯</button>
            <div class="h-divider"></div>
            <button id="add-note" class="tool-item primary" title="Yeni Not [N]">+ 📝</button>
            <button id="add-template-note" class="tool-item" title="Şablon Not">📋</button>
        </aside>
        ` : ''}

        <div class="canvas-surface-wrapper">
            ${canEdit ? `
            <!-- Stickers Modal (Floating) -->
            <div id="sticker-panel" class="floating-subpanel hidden">
                <div class="subpanel-header">Stickers <button class="close-sub">×</button></div>
                <div class="sticker-grid">
                    <button class="sticker-opt">🚀</button><button class="sticker-opt">💡</button>
                    <button class="sticker-opt">🔥</button><button class="sticker-opt">✅</button>
                    <button class="sticker-opt">⚠️</button><button class="sticker-opt">❤️</button>
                    <button class="sticker-opt">🎯</button><button class="sticker-opt">💎</button>
                </div>
            </div>

            <!-- Template Panel (Floating) -->
            <div id="template-panel" class="floating-subpanel hidden">
                <div class="subpanel-header">Not Şablonları <button class="close-template">×</button></div>
                <div class="template-grid">
                    <button class="template-opt" data-template="todo">✅ Yapılacaklar</button>
                    <button class="template-opt" data-template="reminder">⏰ Hatırlatma</button>
                    <button class="template-opt" data-template="idea">💡 Fikir</button>
                    <button class="template-opt" data-template="meeting">📅 Toplantı Notu</button>
                    <button class="template-opt" data-template="bug">🐛 Hata Bildirimi</button>
                    <button class="template-opt" data-template="recipe">🍽️ Tarif</button>
                </div>
            </div>
            ` : ''}

            <div class="canvas-surface" id="canvas-surface" data-bg="dots">
                ${canEdit ? '<div id="lasso-box" class="lasso-overlay hidden"></div>' : ''}
                
                <div id="canvas-viewport" class="canvas-viewport">
                    <canvas id="drawing-canvas"></canvas>
                    <div id="items-container"></div>
                </div>
            </div>
            
            ${canEdit ? `
            <!-- Contextual Controls (Bottom Center) -->
            <div class="context-bar">
                 <div class="color-palette" id="quick-colors">
                    <button class="color-swatch active" data-color="#fef08a" style="background:#fef08a"></button>
                    <button class="color-swatch" data-color="#bbf7d0" style="background:#bbf7d0"></button>
                    <button class="color-swatch" data-color="#bfdbfe" style="background:#bfdbfe"></button>
                    <button class="color-swatch" data-color="#fecaca" style="background:#fecaca"></button>
                    <button class="color-swatch" data-color="#ddd6fe" style="background:#ddd6fe"></button>
                    <button class="color-swatch" data-color="#ffffff" style="background:#ffffff"></button>
                    <button class="color-swatch" data-color="#3b82f6" style="background:#3b82f6"></button>
                </div>
                <div class="v-divider"></div>
                <div class="layer-tools">
                    <button id="undo-btn" title="Geri Al [Ctrl+Z]" disabled>↶</button>
                    <button id="redo-btn" title="İleri Al [Ctrl+Y]" disabled>↷</button>
                    <button id="item-front" title="Öne Getir">🔼</button>
                    <button id="item-back" title="Arkaya Gönder">🔽</button>
                    <button id="delete-selected" class="danger" title="Sil [Del]">🗑️</button>
                </div>
            </div>

            <!-- Background Switcher (Bottom Left) -->
            <div class="bg-switcher">
                <button class="bg-btn active" data-bg="dots">∷</button>
                <button class="bg-btn" data-bg="grid">#</button>
                <button class="bg-btn" data-bg="solid">□</button>
            </div>
            ` : ''}

            <!-- Mini-Map & Zoom (Bottom Right) -->
            <div class="minimap-container">
                <div id="minimap-view"><div id="minimap-viewport"></div></div>
                <div class="zoom-panel">
                    <button id="zoom-out" title="Uzaklaştır">−</button>
                    <span id="zoom-level">100%</span>
                    <button id="zoom-in" title="Yakınlaştır">+</button>
                    <button id="zoom-fit" title="Sığdır">⊞</button>
                    <button id="zoom-reset" title="Sıfırla">⟲</button>
                </div>
            </div>
        </div>

        ${canEdit ? `
        <!-- Right Properties Panel -->
        <aside class="right-panel hidden" id="right-panel">
            <div class="panel-section">
                <div class="panel-header">İçerik Ekle</div>
                <form id="add-embed-form" class="panel-form">
                    <select id="embed-type" class="pro-select">
                        <option value="link">🌐 Web Bağlantısı</option>
                        <option value="embed">📽️ Medya Embed</option>
                        <option value="image">📸 Ekran Görüntüsü</option>
                    </select>
                    <input id="embed-url" type="url" placeholder="URL yapıştırın..." required />
                    <button type="submit" class="pro-btn block primary">Ekle</button>
                </form>
            </div>
            
            <div class="h-divider"></div>

            <div class="panel-section">
                <div class="panel-header">İstatistikler</div>
                <div class="stats-grid">
                    <div class="stat-card"><span class="stat-val" id="count-notes">0</span><span class="stat-label">Not</span></div>
                    <div class="stat-card"><span class="stat-val" id="count-images">0</span><span class="stat-label">Görsel</span></div>
                </div>
            </div>
            
            <div class="h-divider"></div>
            
            <div class="shortcuts-panel">
                <h4>Kısayollar</h4>
                <div class="shortcut"><span>H</span> El</div>
                <div class="shortcut"><span>P</span> Kalem</div>
                <div class="shortcut"><span>E</span> Silgi</div>
                <div class="shortcut"><span>R</span> Dikdörtgen</div>
                <div class="shortcut"><span>O</span> Daire</div>
                <div class="shortcut"><span>A</span> Ok</div>
                <div class="shortcut"><span>L</span> Lasso</div>
                <div class="shortcut"><span>N</span> Yeni Not</div>
                <div class="shortcut"><span>Ctrl+Z</span> Geri Al</div>
                <div class="shortcut"><span>Ctrl+Y</span> İleri Al</div>
                <div class="shortcut"><span>Del</span> Sil</div>
            </div>
        </aside>
        ` : ''}
    </div>
  `;

    // Elements
    const surface = workspace.querySelector<HTMLDivElement>("#canvas-surface");
    const viewport = workspace.querySelector<HTMLDivElement>("#canvas-viewport");
    const itemsContainer = workspace.querySelector<HTMLDivElement>("#items-container");
    const drawingCanvas = workspace.querySelector<HTMLCanvasElement>("#drawing-canvas");
    const syncStatus = workspace.querySelector<HTMLSpanElement>("#sync-status");
    const lassoBox = workspace.querySelector<HTMLDivElement>("#lasso-box");

    if (!surface || !viewport || !itemsContainer || !drawingCanvas) return;

    const ctx = drawingCanvas.getContext("2d");

    // View State
    let panX = 0, panY = 0, scale = 1, searchQuery = "";
    let isPanning = false, lastMouseX = 0, lastMouseY = 0;
    const worldSize = 4000; // Reduced from 8000 to keep payload size manageable
    const minimapViewportSize = 120;
    const minimapBox = workspace.querySelector<HTMLDivElement>("#minimap-viewport");

    // Initialize canvas and viewport size for ALL users (editors + viewers)
    drawingCanvas.width = worldSize;
    drawingCanvas.height = worldSize;
    viewport.style.width = `${worldSize}px`;
    viewport.style.height = `${worldSize}px`;

    // Tools & State
    let isSnapEnabled = false, followingUserId: string | null = null;
    let currentTool = "pen", currentColor = "#fef08a", isDrawingMode = true;
    let selectedId: string | null = null, selectedIds: string[] = [];
    let items: CanvasItem[] = canvas.data?.items ?? [];
    
    // History Manager for Undo/Redo
    const history = new HistoryManager<CanvasItem[]>(50);
    history.push(JSON.parse(JSON.stringify(items)));

    // Update history buttons initial state
    function updateHistoryButtons() {
        const undoBtn = workspace?.querySelector<HTMLButtonElement>("#undo-btn");
        const redoBtn = workspace?.querySelector<HTMLButtonElement>("#redo-btn");
        if (undoBtn) undoBtn.disabled = !history.canUndo();
        if (redoBtn) redoBtn.disabled = !history.canRedo();
    }

    const updateViewport = (byUser = true) => {
        viewport.style.transform = `translate(${panX}px, ${panY}px) scale(${scale})`;
        const zoomLevel = workspace.querySelector("#zoom-level");
        if (zoomLevel) zoomLevel.textContent = `${Math.round(scale * 100)}%`;

        if (minimapBox) {
            const rect = surface.getBoundingClientRect();
            minimapBox.style.width = `${(rect.width / scale) * (minimapViewportSize / worldSize)}px`;
            minimapBox.style.height = `${(rect.height / scale) * (minimapViewportSize / worldSize)}px`;
            minimapBox.style.left = `${(-panX / scale) * (minimapViewportSize / worldSize)}px`;
            minimapBox.style.top = `${(-panY / scale) * (minimapViewportSize / worldSize)}px`;
        }

        if (byUser && socket?.readyState === WebSocket.OPEN) {
            socket.send(JSON.stringify({ type: "presence", userId: user.id, userName: user.name, view: { panX, panY, scale } }));
        }
    };

    // WebSocket — API adresinden bağımsız, her zaman sayfanın kendi origin'i üzerinden bağlanır (nginx /ws proxy'si)
    const wsProto = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${wsProto}//${window.location.host}/ws?canvasId=${encodeURIComponent(canvas.id)}`;
    let socket: WebSocket | null = null;
    const otherCursors = new Map<string, HTMLElement>();
    let reconnectAttempts = 0;
    const maxReconnectAttempts = 5;
    const reconnectDelay = 2000; // 2 seconds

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
                try {
                    let data = event.data;
                    if (data instanceof Blob) data = await data.text();
                    const msg = JSON.parse(String(data));
                    
                    if (msg.type === 'canvasData') {
                        console.log("Alınan canvas verisi:", { ...msg, drawing: msg.drawing.substring(0, 100) + "..." });
                    } else {
                        console.log("Alınan mesaj:", msg);
                    }

                    if (msg.type === "canvasData") {
                        items = msg.items;
                        if (msg.drawing && drawingCanvas && ctx) { // Also check for ctx
                            const img = new Image();
                            img.onload = () => {
                                console.log("Canvas'a çizim görseli aktarılıyor.");
                                ctx.clearRect(0, 0, worldSize, worldSize);
                                ctx.drawImage(img, 0, 0, worldSize, worldSize);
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

    function updatePresence(msg: any) {
        if (msg.userId === user.id) return;
        if (followingUserId === msg.userId && msg.view) {
            panX = msg.view.panX; panY = msg.view.panY; scale = msg.view.scale; updateViewport(false);
        }
        let cursor = otherCursors.get(msg.userId);
        if (!cursor && itemsContainer) {
            cursor = document.createElement("div"); cursor.className = "user-cursor";
            cursor.innerHTML = `<div class="cursor-pointer"></div><div class="cursor-label">${msg.userName}</div>`;
            itemsContainer.appendChild(cursor); otherCursors.set(msg.userId, cursor);
        }
        if (cursor && msg.x !== undefined) { cursor.style.left = `${msg.x}px`; cursor.style.top = `${msg.y}px`; }

        const list = workspace?.querySelector("#active-users-list");
        if (list && !list.querySelector(`[data-uid="${msg.userId}"]`)) {
            const av = document.createElement("div"); av.className = "user-avatar"; av.dataset.uid = msg.userId;
            av.title = msg.userName; av.textContent = msg.userName[0].toUpperCase();
            av.onclick = () => { followingUserId = followingUserId === msg.userId ? null : msg.userId; av.classList.toggle("following", !!followingUserId); };
            list.appendChild(av);
        }
    }

    // Rendering
    function renderItems() {
        if (!itemsContainer) return;
        itemsContainer.innerHTML = "";
        const counts = { notes: 0, images: 0 };

        items.forEach((item) => {
            if (item.type === "image") counts.images++; else counts.notes++;

            const div = document.createElement("div");
            const isSelected = selectedId === item.id || selectedIds.includes(item.id);
            const matchesSearch = searchQuery && item.text?.toLowerCase().includes(searchQuery.toLowerCase());

            div.className = `canvas-item ${isSelected ? "selected" : ""} ${matchesSearch ? "search-hit" : ""}`;
            if (item.type === "note" && !item.url) div.classList.add("auto-size");
            div.style.left = `${item.x}px`; 
            div.style.top = `${item.y}px`;
            div.dataset.itemId = item.id;

            // Controls (only delete)
            if (canEdit) {
                const controls = document.createElement("div");
                controls.className = "item-controls";
                controls.innerHTML = `<button class="item-control-btn delete" title="Sil">🗑️</button>`;
                div.appendChild(controls);

                controls.querySelector('.delete')?.addEventListener('click', (e) => {
                    e.stopPropagation();
                    items = items.filter(i => i.id !== item.id);
                    renderItems();
                    void save(true);
                });
            }

            // Content container
            const content = document.createElement("div");
            content.className = "item-content";

            if (item.type === "image" && item.url) {
                content.innerHTML = `<img src="https://s.wordpress.com/mshots/v1/${encodeURIComponent(item.url)}?w=800" draggable="false" />`;
                div.classList.add("embed-item");
            } else if (item.type === "link" || item.type === "embed") {
                const info = getEmbedInfo(item.url || "");
                
                if (info.type === "youtube" && info.src) {
                    content.innerHTML = `<iframe src="${info.src}" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
                    div.classList.add("embed-item");
                } else if (info.type === "twitter") {
                    content.innerHTML = `<div class="link-card twitter-card">${info.icon} <strong>${info.title}</strong><p>${item.url}</p><small>Tıklayarak görüntüle</small></div>`;
                    content.onclick = (e) => { e.stopPropagation(); window.open(item.url, "_blank"); };
                } else if (info.type === "instagram") {
                    content.innerHTML = `<div class="link-card instagram-card">${info.icon} <strong>${info.title}</strong><p>${item.url}</p><small>Tıklayarak görüntüle</small></div>`;
                    content.onclick = (e) => { e.stopPropagation(); window.open(item.url, "_blank"); };
                } else if (info.type === "reddit") {
                    content.innerHTML = `<div class="link-card reddit-card">${info.icon} <strong>${info.title}</strong><p>${item.url}</p><small>Tıklayarak görüntüle</small></div>`;
                    content.onclick = (e) => { e.stopPropagation(); window.open(item.url, "_blank"); };
                } else if (info.type === "github" && info.user && info.repo) {
                    content.innerHTML = `<div class="link-card github-card">${info.icon} <strong>${info.title}</strong><p>GitHub Repository</p><small>Yükleniyor...</small></div>`;
                    div.classList.add("embed-item");
                    fetch(`https://api.github.com/repos/${info.user}/${info.repo}`)
                        .then(r => r.json())
                        .then(data => {
                            const desc = data.description || "Açıklama yok";
                            const stars = data.stargazers_count || 0;
                            const lang = data.language || "N/A";
                            content.innerHTML = `<div class="link-card github-card">${info.icon} <strong>${info.title}</strong><p>${desc}</p><div class="github-stats">⭐ ${stars} • ${lang}</div></div>`;
                        })
                        .catch(() => {
                            content.innerHTML = `<div class="link-card github-card">${info.icon} <strong>${info.title}</strong><p>GitHub Repository</p></div>`;
                        });
                } else if (info.type === "figma" && info.src) {
                    content.innerHTML = `<iframe src="${info.src}" frameborder="0" allowfullscreen></iframe>`;
                    div.classList.add("embed-item");
                } else if (info.type === "spotify" && info.src) {
                    content.innerHTML = `<iframe src="${info.src}" frameborder="0" allowtransparency="true" allow="encrypted-media"></iframe>`;
                    div.classList.add("embed-item");
                } else {
                    content.innerHTML = `<div class="link-card"><strong>${info.title || "Bağlantı"}</strong><p>${info.domain || item.url}</p></div>`;
                }
            } else {
                const isSticker = item.color === "transparent" && item.text && item.text.length <= 2;
                
                if (isSticker) {
                    div.classList.add("sticker-item");
                    div.style.backgroundColor = "transparent";
                    div.style.fontSize = "3rem";
                    div.style.padding = "0.5rem";
                    div.style.minWidth = "auto";
                    div.style.width = "auto";
                    div.style.height = "auto";
                    div.style.display = "inline-flex";
                    div.style.alignItems = "center";
                    div.style.justifyContent = "center";
                    const t = document.createElement("div");
                    t.className = "sticker-text";
                    t.textContent = item.text || "";
                    t.style.pointerEvents = "none";
                    t.style.userSelect = "none";
                    content.appendChild(t);
                } else {
                    div.classList.add("note-item");
                    div.style.backgroundColor = item.color || "#fef08a";
                    if (item.metadata?.borderStyle) {
                        div.classList.add(`border-${item.metadata.borderStyle}`);
                    }
                    const t = document.createElement("div");
                    t.className = "note-text";
                    t.contentEditable = String(canEdit);
                    t.textContent = item.text || "";

                    t.addEventListener("input", () => {
                        item.text = t.textContent || "";
                        t.style.height = "auto";
                        t.style.height = `${t.scrollHeight}px`;
                        void save();
                    });

                    t.addEventListener("blur", () => {
                        const raw = t.textContent || "";
                        const trimmed = raw.replace(/\n+$/, "").replace(/^\n+/, "");
                        if (trimmed !== raw) {
                            t.textContent = trimmed;
                            item.text = trimmed;
                            void save(true);
                        }
                    });

                    content.appendChild(t);
                    requestAnimationFrame(() => {
                        t.style.height = "auto";
                        t.style.height = `${t.scrollHeight}px`;
                    });
                }
            }

            div.appendChild(content);

            // Item mousedown for dragging
            div.addEventListener("mousedown", (e) => {
                if (!canEdit) return;
                const target = e.target as HTMLElement;
                if (target.closest('.item-controls') || target.isContentEditable || target.tagName === 'IFRAME') {
                    return;
                }

                e.preventDefault();
                e.stopPropagation();

                if (!e.shiftKey) selectedIds = [];
                selectedId = item.id;
                if (!selectedIds.includes(item.id)) selectedIds.push(item.id);
                renderItems();

                isDragging = true;
                dragId = item.id;
                workspace?.classList.add("dragging");
                document.querySelectorAll('iframe').forEach(iframe => {
                    (iframe as HTMLElement).style.pointerEvents = 'none';
                });

                if (surface) {
                    const surfaceRect = surface.getBoundingClientRect();
                    dragOffsetX = (e.clientX - surfaceRect.left - panX) / scale - item.x;
                    dragOffsetY = (e.clientY - surfaceRect.top - panY) / scale - item.y;
                }
            });

            itemsContainer.appendChild(div);
        });

        const nVal = workspace?.querySelector("#count-notes");
        const iVal = workspace?.querySelector("#count-images");
        if (nVal) nVal.textContent = String(counts.notes);
        if (iVal) iVal.textContent = String(counts.images);
    }

    let saveTimeout: any = null;
    let lastApiSave = 0;
    const API_SAVE_INTERVAL = 3000;

    async function save(immediate = false, addToHistory = true) {
        if (!canEdit || !drawingCanvas) return;

        if (addToHistory) {
            history.push(JSON.parse(JSON.stringify(items)));
            updateHistoryButtons();
        }

        // Show saving indicator
        if (syncStatus) {
            syncStatus.textContent = "Kaydediliyor...";
            syncStatus.style.color = "#f59e0b";
        }

        const performSave = async () => {
            const drawing = drawingCanvas.toDataURL("image/jpeg", 0.6);
            const payload = { type: "canvasData", items, drawing };

            // Always send via WebSocket for real-time sync
            if (socket?.readyState === WebSocket.OPEN) {
                try {
                    socket.send(JSON.stringify(payload));
                } catch (e) {
                    console.error("WebSocket gönderme hatası:", e);
                }
            }

            // Throttle API saves to avoid 413 errors
            const now = Date.now();
            if (now - lastApiSave < API_SAVE_INTERVAL && !immediate) {
                if (syncStatus) {
                    syncStatus.textContent = "Buluta Kaydedildi";
                    syncStatus.style.color = "#4ade80";
                }
                return;
            }
            lastApiSave = now;

            // Save to API (for persistence)
            try {
                await api.canvases.update(project.id, canvas.id, { items, drawing });
                if (syncStatus) {
                    syncStatus.textContent = "Buluta Kaydedildi";
                    syncStatus.style.color = "#4ade80";
                }
            } catch (e: any) {
                const status = e?.status || e?.message?.includes?.('413') ? 413 : 0;
                if (status === 413) {
                    console.warn("Canvas verisi çok büyük, düşük kalite ile yeniden deneniyor...");
                    const smallDrawing = drawingCanvas.toDataURL("image/jpeg", 0.3);
                    try {
                        await api.canvases.update(project.id, canvas.id, { items, drawing: smallDrawing });
                        if (syncStatus) {
                            syncStatus.textContent = "Buluta Kaydedildi";
                            syncStatus.style.color = "#4ade80";
                        }
                    } catch (e2) {
                        console.error("Canvas verisi kaydedilemedi:", e2);
                        if (syncStatus) {
                            syncStatus.textContent = "Kaydetme Hatası";
                            syncStatus.style.color = "#ef4444";
                        }
                    }
                } else {
                    console.error("Canvas verisi kaydedilemedi:", e);
                    if (syncStatus) {
                        syncStatus.textContent = "Kaydetme Hatası";
                        syncStatus.style.color = "#ef4444";
                    }
                }
            }
        };

        if (immediate) {
            clearTimeout(saveTimeout);
            await performSave();
        } else {
            if (saveTimeout) return;
            saveTimeout = setTimeout(async () => {
                await performSave();
                saveTimeout = null;
            }, 1500);
        }
    }

    function performUndo() {
        const prevState = history.undo();
        if (prevState) {
            items = JSON.parse(JSON.stringify(prevState));
            renderItems();
            void save(true, false);
            updateHistoryButtons();
        }
    }

    function performRedo() {
        const nextState = history.redo();
        if (nextState) {
            items = JSON.parse(JSON.stringify(nextState));
            renderItems();
            void save(true, false);
            updateHistoryButtons();
        }
    }

    // Advanced PNG Export (Feature 1)
    const exportAsPNG = async () => {
        if (!drawingCanvas || !itemsContainer) return;
        const tempCanvas = document.createElement("canvas");
        const ctx = tempCanvas.getContext("2d");
        const rect = surface.getBoundingClientRect();
        tempCanvas.width = rect.width; tempCanvas.height = rect.height;
        if (!ctx) return;

        // Draw background
        ctx.fillStyle = "#0f172a"; ctx.fillRect(0, 0, tempCanvas.width, tempCanvas.height);

        // Draw drawings
        ctx.drawImage(drawingCanvas, panX, panY, worldSize * scale, worldSize * scale);

        // Simulating item draw is complex, we use simple method
        const link = document.createElement('a');
        link.download = `canvas-${canvas.name}.png`;
        link.href = tempCanvas.toDataURL();
        link.click();
    };

    // Interaction State
    let isDragging = false, dragId: string | null = null, dragOffsetX = 0, dragOffsetY = 0;
    let isDrawingActive = false, snapshot: ImageData | null = null, startX = 0, startY = 0;
    let isLassoing = false, lassoStartX = 0, lassoStartY = 0;

    // Pan event listeners (available for both editor and viewer)
    surface.addEventListener("mousedown", (e) => {
        // Click on empty canvas: deselect all items
        if (e.target === surface || e.target === itemsContainer) {
            selectedId = null;
            selectedIds = [];
            renderItems();
        }
        
        // Middle button (scroll button) or hand tool for panning
        if (e.button === 1 || (canEdit && currentTool === "hand")) {
            isPanning = true; 
            lastMouseX = e.clientX; 
            lastMouseY = e.clientY;
            surface.style.cursor = "grabbing";
            e.preventDefault();
            return;
        }
    });

    // Global mousemove for pan (works for both editor and viewer)
    window.addEventListener("mousemove", (e) => {
        if (isPanning) {
            panX += e.clientX - lastMouseX; 
            panY += e.clientY - lastMouseY;
            lastMouseX = e.clientX; 
            lastMouseY = e.clientY; 
            updateViewport();
        }
    });

    // Global mouseup for pan (works for both editor and viewer)
    window.addEventListener("mouseup", () => {
        if (isPanning) { 
            isPanning = false; 
            if (canEdit) {
                surface.style.cursor = currentTool === "hand" ? "grab" : "crosshair";
            } else {
                surface.style.cursor = "default";
            }
        }
    });

    if (drawingCanvas && canEdit) {
        // const ctx = drawingCanvas.getContext("2d"); // Moved to higher scope for tool selection logic

        // Line width constants
        const minLineWidth = 2;
        const maxLineWidth = 10;
        const baseLineWidth = 4;
        const minEraserWidth = 10;
        const maxEraserWidth = 40;
        const baseEraserWidth = 30;

        // Drawing and tool-specific event listeners (only for editors)
        surface.addEventListener("mousedown", (e) => {
            // Skip if already handled by pan
            if (e.button === 1 || currentTool === "hand") {
                return;
            }
            
            if (currentTool === "lasso") {
                isLassoing = true; 
                // Get position relative to surface
                if (surface) {
                    const rect = surface.getBoundingClientRect();
                    lassoStartX = e.clientX - rect.left; 
                    lassoStartY = e.clientY - rect.top;
                } else {
                    lassoStartX = e.clientX; 
                    lassoStartY = e.clientY;
                }
                if (lassoBox) { lassoBox.classList.remove("hidden"); lassoBox.style.width = "0"; lassoBox.style.height = "0"; }
                return;
            }
            if (!isDrawingMode || !ctx) return;
            isDrawingActive = true;
            const rect = surface.getBoundingClientRect();
            startX = (e.clientX - rect.left - panX) / scale; 
            startY = (e.clientY - rect.top - panY) / scale;
            
            // Save context state before drawing
            ctx.save();
            
            ctx.beginPath(); 
            ctx.strokeStyle = currentColor; // Always set current color
            ctx.lineCap = "round";
            
            if (currentTool === "eraser") { 
                ctx.globalCompositeOperation = "destination-out"; 
                ctx.lineWidth = Math.max(minEraserWidth, Math.min(maxEraserWidth, baseEraserWidth / scale));
            } else { 
                ctx.globalCompositeOperation = "source-over";
                ctx.lineWidth = Math.max(minLineWidth, Math.min(maxLineWidth, baseLineWidth / scale));
            }
            
            ctx.moveTo(startX, startY);
            if (["rect", "circle", "arrow"].includes(currentTool)) {
                snapshot = ctx.getImageData(0, 0, worldSize, worldSize);
            }
        });

        window.addEventListener("mousemove", (e) => {
            const rect = surface.getBoundingClientRect();
            const currX = (e.clientX - rect.left - panX) / scale;
            const currY = (e.clientY - rect.top - panY) / scale;

            if (socket?.readyState === WebSocket.OPEN) {
                socket.send(JSON.stringify({ type: "presence", userId: user.id, userName: user.name, x: currX, y: currY }));
            }

            if (isPanning) {
                panX += e.clientX - lastMouseX; panY += e.clientY - lastMouseY;
                lastMouseX = e.clientX; lastMouseY = e.clientY; updateViewport(); return;
            }

            if (isLassoing && lassoBox && surface) {
                const rect = surface.getBoundingClientRect();
                const currentX = e.clientX - rect.left;
                const currentY = e.clientY - rect.top;
                const w = currentX - lassoStartX;
                const h = currentY - lassoStartY;
                lassoBox.style.width = `${Math.abs(w)}px`; 
                lassoBox.style.height = `${Math.abs(h)}px`;
                lassoBox.style.left = `${w > 0 ? lassoStartX : currentX}px`;
                lassoBox.style.top = `${h > 0 ? lassoStartY : currentY}px`;
                return;
            }

            if (isDragging && dragId) {
                const it = items.find(i => i.id === dragId);
                if (it) {
                    const rect = surface.getBoundingClientRect();
                    let nx = (e.clientX - rect.left - panX) / scale - dragOffsetX;
                    let ny = (e.clientY - rect.top - panY) / scale - dragOffsetY;
                    if (isSnapEnabled) { nx = Math.round(nx / 20) * 20; ny = Math.round(ny / 20) * 20; }
                    it.x = nx; it.y = ny;
                    
                    // Update only the dragged item's position in DOM without re-rendering all items
                    const draggedElement = itemsContainer?.querySelector(`[data-item-id="${dragId}"]`) as HTMLElement;
                    if (draggedElement) {
                        draggedElement.style.left = `${nx}px`;
                        draggedElement.style.top = `${ny}px`;
                    }
                }
                return;
            }

            if (!isDrawingActive || !ctx) return;
            if (currentTool === "pen") {
                ctx.strokeStyle = currentColor;
                ctx.lineTo(currX, currY);
                ctx.stroke();
            } else if (currentTool === "eraser") {
                ctx.lineTo(currX, currY);
                ctx.stroke();
            } else if (snapshot) {
                ctx.putImageData(snapshot, 0, 0); 
                ctx.beginPath();
                ctx.strokeStyle = currentColor; // Ensure color is set for shapes
                ctx.lineWidth = Math.max(2, Math.min(10, 4 / scale));
                
                if (currentTool === "rect") {
                    ctx.strokeRect(startX, startY, currX - startX, currY - startY);
                } else if (currentTool === "circle") {
                    const r = Math.sqrt(Math.pow(currX - startX, 2) + Math.pow(currY - startY, 2));
                    ctx.arc(startX, startY, r, 0, Math.PI * 2); 
                    ctx.stroke();
                } else if (currentTool === "arrow") {
                    const ang = Math.atan2(currY - startY, currX - startX);
                    ctx.moveTo(startX, startY); 
                    ctx.lineTo(currX, currY);
                    ctx.lineTo(currX - 12 * Math.cos(ang - Math.PI / 6), currY - 12 * Math.sin(ang - Math.PI / 6));
                    ctx.moveTo(currX, currY); 
                    ctx.lineTo(currX - 12 * Math.cos(ang + Math.PI / 6), currY - 12 * Math.sin(ang + Math.PI / 6));
                    ctx.stroke();
                }
            }
        });

        window.addEventListener("mouseup", () => {
            if (isPanning) { 
                isPanning = false; 
                surface.style.cursor = currentTool === "hand" ? "grab" : "crosshair"; 
            }
            if (isDrawingActive) { 
                isDrawingActive = false;
                // Restore context state after drawing
                if (ctx) ctx.restore();
                void save(true); 
            }
            if (isDragging) { 
                isDragging = false; 
                dragId = null; 
                // Remove dragging class from workspace
                workspace.classList.remove("dragging");
                // Re-enable pointer events on iframes
                document.querySelectorAll('iframe').forEach(iframe => {
                    (iframe as HTMLElement).style.pointerEvents = '';
                });
                // Re-render all items to ensure proper state
                renderItems();
                void save(true); 
            }
            if (isLassoing) {
                isLassoing = false; lassoBox?.classList.add("hidden");
                const rectL = lassoBox!.getBoundingClientRect();
                const surfaceRect = surface!.getBoundingClientRect();
                selectedIds = items.filter(it => {
                    // Calculate item's screen position
                    const itemScreenX = (it.x * scale) + panX + surfaceRect.left;
                    const itemScreenY = (it.y * scale) + panY + surfaceRect.top;
                    // Check if item center is inside lasso box
                    const itemCenterX = itemScreenX + 100; // approximate item width/2
                    const itemCenterY = itemScreenY + 50;  // approximate item height/2
                    return itemCenterX > rectL.left && itemCenterX < rectL.right && itemCenterY > rectL.top && itemCenterY < rectL.bottom;
                }).map(i => i.id);
                renderItems();
            }
        });
    }

    // Feature 2: Search (Logic)
    workspace.querySelector("#canvas-search")?.addEventListener("input", (e) => {
        searchQuery = (e.target as HTMLInputElement).value; renderItems();
    });

    // Feature 3: Export PNG & JPEG
    workspace.querySelector("#export-png")?.addEventListener("click", exportAsPNG);
    workspace.querySelector("#export-jpeg")?.addEventListener("click", () => {
        if (!drawingCanvas || !surface) return;
        const tempCanvas = document.createElement("canvas");
        const tempCtx = tempCanvas.getContext("2d");
        const rect = surface.getBoundingClientRect();
        tempCanvas.width = rect.width; tempCanvas.height = rect.height;
        if (!tempCtx) return;
        tempCtx.fillStyle = "#0f172a"; tempCtx.fillRect(0, 0, tempCanvas.width, tempCanvas.height);
        tempCtx.drawImage(drawingCanvas, panX, panY, worldSize * scale, worldSize * scale);
        const link = document.createElement('a');
        link.download = `canvas-${canvas.name}.jpg`;
        link.href = tempCanvas.toDataURL("image/jpeg", 0.9);
        link.click();
    });

    // Tools
    const selectT = (t: string) => {
        currentTool = t; 
        isDrawingMode = !["hand", "sticker", "lasso"].includes(t);
        
        // Reset context state when changing tools
        if (drawingCanvas && ctx) {
            ctx.globalCompositeOperation = "source-over";
            ctx.strokeStyle = currentColor;
            const minLineWidth = 2;
            const maxLineWidth = 10;
            const baseLineWidth = 4;
            ctx.lineWidth = Math.max(minLineWidth, Math.min(maxLineWidth, baseLineWidth / scale));
        }
        
        workspace.querySelectorAll(".tool-item").forEach(b => b.classList.remove("active"));
        workspace.querySelector(`#${t === "pen" ? "toggle-pen" : (t === "lasso" ? "tool-lasso" : "tool-" + t)}`)?.classList.add("active");
        surface.style.cursor = t === "hand" ? "grab" : "crosshair";
        workspace.querySelector("#sticker-panel")?.classList.toggle("hidden", t !== "sticker");
    };

    workspace.querySelector("#tool-hand")?.addEventListener("click", () => selectT("hand"));
    workspace.querySelector("#toggle-pen")?.addEventListener("click", () => selectT("pen"));
    workspace.querySelector("#tool-eraser")?.addEventListener("click", () => selectT("eraser"));
    workspace.querySelector("#tool-rect")?.addEventListener("click", () => selectT("rect"));
    workspace.querySelector("#tool-circle")?.addEventListener("click", () => selectT("circle"));
    workspace.querySelector("#tool-arrow")?.addEventListener("click", () => selectT("arrow"));
    workspace.querySelector("#tool-sticker")?.addEventListener("click", () => selectT("sticker"));
    workspace.querySelector("#tool-lasso")?.addEventListener("click", () => selectT("lasso"));

    workspace.querySelector("#toggle-snap")?.addEventListener("click", (e) => { isSnapEnabled = !isSnapEnabled; (e.currentTarget as HTMLElement).classList.toggle("active", isSnapEnabled); });
    workspace.querySelector("#toggle-follow")?.addEventListener("click", () => { followingUserId = null; workspace.querySelectorAll(".user-avatar").forEach(a => a.classList.remove("following")); });
    
    // Toggle right panel
    workspace.querySelector("#toggle-right-panel")?.addEventListener("click", (e) => {
        const panel = workspace.querySelector("#right-panel");
        panel?.classList.toggle("hidden");
        (e.currentTarget as HTMLElement).classList.toggle("active", !panel?.classList.contains("hidden"));
    });
    
    // Toggle fullscreen
    workspace.querySelector("#toggle-fullscreen")?.addEventListener("click", () => {
        const workspaceSection = document.querySelector(".workspace-section-wide");
        const proHeader = document.querySelector(".pro-header");
        
        if (workspaceSection?.classList.contains("fullscreen")) {
            workspaceSection.classList.remove("fullscreen");
            if (proHeader) (proHeader as HTMLElement).style.display = "";
        } else {
            workspaceSection?.classList.add("fullscreen");
            if (proHeader) (proHeader as HTMLElement).style.display = "none";
        }
    });

    workspace.querySelectorAll(".sticker-opt").forEach(btn => btn.addEventListener("click", (e) => {
        const emoji = (e.target as HTMLElement).textContent || "✨";
        // Add sticker at viewport center
        if (surface) {
            const rect = surface.getBoundingClientRect();
            const centerX = (rect.width / 2 - panX) / scale;
            const centerY = (rect.height / 2 - panY) / scale;
            items.push({ id: crypto.randomUUID(), x: centerX, y: centerY, text: emoji, type: "note", color: "transparent" });
        } else {
            items.push({ id: crypto.randomUUID(), x: 200, y: 200, text: emoji, type: "note", color: "transparent" });
        }
        renderItems(); void save(true);
    }));

    workspace.querySelector(".close-sub")?.addEventListener("click", () => selectT("pen"));

    // Feature: Note Templates
    workspace.querySelector("#add-template-note")?.addEventListener("click", () => {
        workspace.querySelector("#template-panel")?.classList.toggle("hidden");
        workspace.querySelector("#sticker-panel")?.classList.add("hidden");
    });

    workspace.querySelector(".close-template")?.addEventListener("click", () => {
        workspace.querySelector("#template-panel")?.classList.add("hidden");
    });

    const noteTemplates: Record<string, string> = {
        todo: " Yapılacaklar:\n☐ \n☐ \n☐ ",
        reminder: " Hatırlatma:\n📅 \n⏰ ",
        idea: " Fikir:\n💡 ",
        meeting: " Toplantı Notu:\n📅 Tarih: \n👥 Katılımcılar: \n📝 Notlar: \n✅ Aksiyonlar: ",
        bug: " Hata Bildirimi:\n🐛 Açıklama: \n🔄 Tekrarlama: \n Beklenen: \n Gerçekleşen: ",
        recipe: " Tarif:\n Malzemeler: \n Yapılışı: \n "
    };

    workspace.querySelectorAll(".template-opt").forEach(btn => btn.addEventListener("click", (e) => {
        const template = (e.currentTarget as HTMLElement).dataset.template || "todo";
        const text = noteTemplates[template] || "";
        const colors: Record<string, string> = {
            todo: "#bbf7d0", reminder: "#fecaca", idea: "#fef08a",
            meeting: "#bfdbfe", bug: "#fecaca", recipe: "#ddd6fe"
        };
        const cx = surface ? (surface.getBoundingClientRect().width / 2 - panX) / scale : 200;
        const cy = surface ? (surface.getBoundingClientRect().height / 2 - panY) / scale : 200;
        items.push({
            id: crypto.randomUUID(), x: cx, y: cy,
            text, type: "note", color: colors[template] || "#fef08a"
        });
        renderItems(); void save(true);
        workspace.querySelector("#template-panel")?.classList.add("hidden");
    }));

    // Feature: Zoom to Fit (fits all items in viewport)
    workspace.querySelector("#zoom-fit")?.addEventListener("click", () => {
        if (!items.length || !surface) return;
        const rect = surface.getBoundingClientRect();
        let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
        items.forEach(item => {
            minX = Math.min(minX, item.x);
            minY = Math.min(minY, item.y);
            maxX = Math.max(maxX, item.x + 300);
            maxY = Math.max(maxY, item.y + 200);
        });
        const contentW = maxX - minX;
        const contentH = maxY - minY;
        if (contentW <= 0 || contentH <= 0) return;
        const padX = 60, padY = 60;
        scale = Math.min(
            (rect.width - padX * 2) / contentW,
            (rect.height - padY * 2) / contentH,
            2
        );
        scale = Math.max(scale, 0.05);
        panX = (rect.width - contentW * scale) / 2 - minX * scale;
        panY = (rect.height - contentH * scale) / 2 - minY * scale;
        updateViewport();
    });

    surface.addEventListener("wheel", (e) => {
        e.preventDefault(); // Always prevent default to avoid page zoom
        if (e.ctrlKey || e.metaKey) {
            const factor = Math.pow(1.1, -e.deltaY / 100); const rect = surface.getBoundingClientRect();
            const mouseX = e.clientX - rect.left, mouseY = e.clientY - rect.top;
            const beforeX = (mouseX - panX) / scale, beforeY = (mouseY - panY) / scale;
            scale = Math.min(Math.max(scale * factor, 0.05), 5); panX = mouseX - beforeX * scale; panY = mouseY - beforeY * scale; updateViewport();
        } else { panX -= e.deltaX; panY -= e.deltaY; updateViewport(); }
    }, { passive: false });

    // Prevent page zoom when scrolling anywhere in the workspace
    workspace.addEventListener("wheel", (e) => {
        e.preventDefault();
    }, { passive: false });

    workspace.querySelector("#zoom-in")?.addEventListener("click", () => { scale *= 1.2; updateViewport(); });
    workspace.querySelector("#zoom-out")?.addEventListener("click", () => { scale /= 1.2; updateViewport(); });
    workspace.querySelector("#zoom-reset")?.addEventListener("click", () => { scale = 1; panX = 0; panY = 0; updateViewport(); });

    workspace.querySelector("#undo-btn")?.addEventListener("click", performUndo);
    workspace.querySelector("#redo-btn")?.addEventListener("click", performRedo);

    workspace.querySelector("#item-front")?.addEventListener("click", () => {
        if (selectedIds.length) {
            selectedIds.forEach(id => {
                const index = items.findIndex(i => i.id === id);
                if (index !== -1 && index < items.length - 1) {
                    const item = items.splice(index, 1)[0];
                    items.push(item);
                }
            });
            renderItems(); void save();
        }
    });

    workspace.querySelector("#item-back")?.addEventListener("click", () => {
        if (selectedIds.length) {
            selectedIds.forEach(id => {
                const index = items.findIndex(i => i.id === id);
                if (index !== -1 && index > 0) {
                    const item = items.splice(index, 1)[0];
                    items.unshift(item);
                }
            });
            renderItems(); void save();
        }
    });

    workspace.querySelector("#delete-selected")?.addEventListener("click", () => {
        if (selectedIds.length) { 
            items = items.filter(i => !selectedIds.includes(i.id)); 
            selectedIds = []; 
            selectedId = null;
            renderItems(); 
            void save(); 
        }
        // Switch to select/lasso mode after delete
        selectT("lasso");
    });

    workspace.querySelector("#add-note")?.addEventListener("click", () => {
        const id = crypto.randomUUID(); items.push({ id, x: (100 - panX) / scale, y: (100 - panY) / scale, text: "Yeni Not...", color: currentColor });
        selectedId = id; selectedIds = [id]; renderItems(); void save(true);
    });

    workspace.querySelector("#add-embed-form")?.addEventListener("submit", (e) => {
        e.preventDefault(); const url = (workspace.querySelector("#embed-url") as HTMLInputElement).value;
        const type = (workspace.querySelector("#embed-type") as HTMLSelectElement).value;
        const id = crypto.randomUUID(); items.push({ id, x: (300 - panX) / scale, y: (300 - panY) / scale, text: "", type: type as any, url });
        selectedId = id; selectedIds = [id]; renderItems(); void save(true);
    });

    workspace.querySelectorAll(".bg-btn").forEach(b => b.addEventListener("click", (e) => {
        surface.dataset.bg = (e.currentTarget as HTMLElement).dataset.bg;
        workspace.querySelectorAll(".bg-btn").forEach(btn => btn.classList.remove("active")); (e.currentTarget as HTMLElement).classList.add("active");
    }));

    workspace.querySelectorAll(".color-swatch").forEach(b => b.addEventListener("click", (e) => {
        currentColor = (e.currentTarget as HTMLElement).dataset.color || "#fef08a";
        workspace.querySelectorAll(".color-swatch").forEach(s => s.classList.remove("active")); (e.currentTarget as HTMLElement).classList.add("active");
        if (selectedIds.length) { items.forEach(it => { if (selectedIds.includes(it.id)) it.color = currentColor; }); renderItems(); void save(); }
    }));

    workspace.querySelector("#share-canvas")?.addEventListener("click", async () => {
        if (!canEdit) {
            alert("Paylaşım ayarlarını sadece proje sahibi değiştirebilir.");
            return;
        }
        
        const isOwner = project.ownerId === user.id;
        if (!isOwner) {
            alert("Paylaşım ayarlarını sadece proje sahibi değiştirebilir.");
            return;
        }

        const hasToken = !!canvas.publicToken;
        
        if (confirm(`Bu panoyu ${hasToken ? "kapatmak" : "herkese açık olarak paylaşmak"} istiyor musunuz?`)) {
            try {
                const updated = await api.canvases.publish(project.id, canvas.id, !hasToken);
                canvas.publicToken = updated.publicToken;
                
                if (updated.publicToken) {
                    const shareUrl = `${window.location.origin}${window.location.pathname}?viewToken=${updated.publicToken}`;
                    prompt("Paylaşım bağlantısı (kopyalamak için Ctrl+C):", shareUrl);
                } else {
                    alert("Paylaşım kapatıldı.");
                }
            } catch (err: any) {
                alert("Hata: " + err.message);
            }
        }
    });

    workspace.querySelector("#toggle-fullscreen")?.addEventListener("click", () => { if (document.fullscreenElement) document.exitFullscreen(); else workspace.requestFullscreen(); });
    workspace.querySelector("#toggle-full-page")?.addEventListener("click", () => workspace.classList.toggle("full-page-active"));

    window.addEventListener("keydown", (e) => {
        if (e.target instanceof HTMLInputElement || (e.target as HTMLElement).isContentEditable) return;
        
        // Undo/Redo
        if ((e.ctrlKey || e.metaKey) && e.key === "z" && !e.shiftKey) {
            e.preventDefault();
            performUndo();
        } else if ((e.ctrlKey || e.metaKey) && (e.key === "y" || (e.key === "z" && e.shiftKey))) {
            e.preventDefault();
            performRedo();
        }
        
        // Escape: deselect all
        if (e.key === "Escape") {
            selectedId = null;
            selectedIds = [];
            renderItems();
        }
        
        // Delete
        if (e.key === "Delete" || e.key === "Backspace") { 
            if (selectedIds.length) {
                items = items.filter(i => !selectedIds.includes(i.id)); 
                selectedIds = []; 
                selectedId = null;
                renderItems(); 
                void save(); 
            }
        }
        
        // Tool shortcuts
        if (e.key === "h") selectT("hand"); 
        if (e.key === "p") selectT("pen"); 
        if (e.key === "l") selectT("lasso");
        if (e.key === "e") selectT("eraser");
        if (e.key === "r") selectT("rect");
        if (e.key === "o") selectT("circle");
        if (e.key === "a") selectT("arrow");
        if (e.key === "n") workspace.querySelector<HTMLButtonElement>("#add-note")?.click();
    });

    renderItems(); 
    
    // Center the viewport initially
    if (surface) {
        const rect = surface.getBoundingClientRect();
        panX = (rect.width - worldSize * scale) / 2;
        panY = (rect.height - worldSize * scale) / 2;
    }
    
    updateViewport();
    
    // Load initial drawing if exists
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
}
