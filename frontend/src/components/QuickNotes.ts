// Quick Notes Floating Widget
export interface QuickNote {
    id: string;
    text: string;
    timestamp: string;
    color: string;
}

export class QuickNotesWidget {
    private notes: QuickNote[] = [];
    private container: HTMLElement | null = null;
    private isOpen: boolean = false;
    private onAddNote?: (note: QuickNote) => void;

    constructor(onAddNote?: (note: QuickNote) => void) {
        this.onAddNote = onAddNote;
        this.loadNotes();
    }

    private loadNotes(): void {
        const saved = localStorage.getItem('quickNotes');
        if (saved) {
            try {
                this.notes = JSON.parse(saved);
            } catch (e) {
                this.notes = [];
            }
        }
    }

    private saveNotes(): void {
        localStorage.setItem('quickNotes', JSON.stringify(this.notes));
    }

    render(parentElement: HTMLElement): void {
        const widget = document.createElement('div');
        widget.className = 'quick-notes-widget';
        widget.innerHTML = `
            <button class="quick-notes-toggle" title="Hızlı Notlar">
                📝 <span class="note-count">${this.notes.length}</span>
            </button>
            <div class="quick-notes-panel ${this.isOpen ? 'open' : ''}">
                <div class="quick-notes-header">
                    <h4>⚡ Hızlı Notlar</h4>
                    <button class="close-quick-notes">×</button>
                </div>
                <div class="quick-notes-input">
                    <textarea placeholder="Hızlı not ekle..." rows="3"></textarea>
                    <div class="quick-notes-actions">
                        <select class="note-color-select">
                            <option value="#fef08a">🟡 Sarı</option>
                            <option value="#bbf7d0">🟢 Yeşil</option>
                            <option value="#bfdbfe">🔵 Mavi</option>
                            <option value="#fecaca">🔴 Kırmızı</option>
                            <option value="#ddd6fe">🟣 Mor</option>
                        </select>
                        <button class="add-quick-note-btn">Ekle</button>
                    </div>
                </div>
                <div class="quick-notes-list">
                    ${this.renderNotesList()}
                </div>
            </div>
        `;

        this.container = widget;
        parentElement.appendChild(widget);
        this.attachEvents();
    }

    private renderNotesList(): string {
        if (this.notes.length === 0) {
            return '<div class="empty-notes">Henüz not yok</div>';
        }

        return this.notes.map(note => `
            <div class="quick-note-item" data-id="${note.id}" style="background: ${note.color}">
                <div class="note-text">${this.escapeHtml(note.text)}</div>
                <div class="note-footer">
                    <span class="note-time">${this.formatTime(note.timestamp)}</span>
                    <div class="note-actions">
                        <button class="add-to-canvas-btn" title="Canvas'a Ekle">➕</button>
                        <button class="delete-note-btn" title="Sil">🗑️</button>
                    </div>
                </div>
            </div>
        `).join('');
    }

    private attachEvents(): void {
        if (!this.container) return;

        const toggle = this.container.querySelector('.quick-notes-toggle');
        const panel = this.container.querySelector('.quick-notes-panel');
        const closeBtn = this.container.querySelector('.close-quick-notes');
        const addBtn = this.container.querySelector('.add-quick-note-btn');
        const textarea = this.container.querySelector('textarea');
        const colorSelect = this.container.querySelector('.note-color-select') as HTMLSelectElement;

        toggle?.addEventListener('click', () => {
            this.isOpen = !this.isOpen;
            panel?.classList.toggle('open', this.isOpen);
        });

        closeBtn?.addEventListener('click', () => {
            this.isOpen = false;
            panel?.classList.remove('open');
        });

        addBtn?.addEventListener('click', () => {
            if (textarea && (textarea as HTMLTextAreaElement).value.trim()) {
                this.addNote((textarea as HTMLTextAreaElement).value, colorSelect.value);
                (textarea as HTMLTextAreaElement).value = '';
            }
        });

        textarea?.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                addBtn?.dispatchEvent(new Event('click'));
            }
        });

        // Delegate events for dynamic buttons
        this.container.addEventListener('click', (e) => {
            const target = e.target as HTMLElement;
            
            if (target.classList.contains('delete-note-btn')) {
                const noteItem = target.closest('.quick-note-item');
                const noteId = noteItem?.getAttribute('data-id');
                if (noteId) this.deleteNote(noteId);
            }
            
            if (target.classList.contains('add-to-canvas-btn')) {
                const noteItem = target.closest('.quick-note-item');
                const noteId = noteItem?.getAttribute('data-id');
                if (noteId) {
                    const note = this.notes.find(n => n.id === noteId);
                    if (note && this.onAddNote) {
                        this.onAddNote(note);
                    }
                }
            }
        });
    }

    private addNote(text: string, color: string): void {
        const note: QuickNote = {
            id: crypto.randomUUID(),
            text: text.trim(),
            timestamp: new Date().toISOString(),
            color
        };

        this.notes.unshift(note);
        this.saveNotes();
        this.updateList();
        this.updateCount();
    }

    private deleteNote(id: string): void {
        this.notes = this.notes.filter(n => n.id !== id);
        this.saveNotes();
        this.updateList();
        this.updateCount();
    }

    private updateList(): void {
        const list = this.container?.querySelector('.quick-notes-list');
        if (list) {
            list.innerHTML = this.renderNotesList();
        }
    }

    private updateCount(): void {
        const count = this.container?.querySelector('.note-count');
        if (count) {
            count.textContent = String(this.notes.length);
        }
    }

    private formatTime(timestamp: string): string {
        const date = new Date(timestamp);
        const now = new Date();
        const diff = now.getTime() - date.getTime();
        const minutes = Math.floor(diff / 60000);
        const hours = Math.floor(diff / 3600000);
        const days = Math.floor(diff / 86400000);

        if (minutes < 1) return 'Az önce';
        if (minutes < 60) return `${minutes}dk önce`;
        if (hours < 24) return `${hours}sa önce`;
        if (days < 7) return `${days}g önce`;
        return date.toLocaleDateString('tr-TR');
    }

    private escapeHtml(text: string): string {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    destroy(): void {
        this.container?.remove();
        this.container = null;
    }
}
