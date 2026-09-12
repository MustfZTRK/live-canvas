// Enhanced Collaborative Cursors with Colors and Names
export interface CursorUser {
    id: string;
    name: string;
    color: string;
    x: number;
    y: number;
    lastUpdate: number;
}

export class CollaborativeCursors {
    private cursors: Map<string, CursorUser> = new Map();
    private container: HTMLElement;
    private colors: string[] = [
        '#ef4444', '#f59e0b', '#10b981', '#3b82f6', 
        '#8b5cf6', '#ec4899', '#14b8a6', '#f97316'
    ];
    private colorIndex: number = 0;
    private cleanupInterval: number = 0;

    constructor(container: HTMLElement) {
        this.container = container;
        this.startCleanup();
    }

    private getNextColor(): string {
        const color = this.colors[this.colorIndex];
        this.colorIndex = (this.colorIndex + 1) % this.colors.length;
        return color;
    }

    addOrUpdateCursor(userId: string, userName: string, x: number, y: number): void {
        let cursor = this.cursors.get(userId);
        
        if (!cursor) {
            cursor = {
                id: userId,
                name: userName,
                color: this.getNextColor(),
                x,
                y,
                lastUpdate: Date.now()
            };
            this.cursors.set(userId, cursor);
            this.createCursorElement(cursor);
        } else {
            cursor.x = x;
            cursor.y = y;
            cursor.lastUpdate = Date.now();
            this.updateCursorPosition(cursor);
        }
    }

    private createCursorElement(cursor: CursorUser): void {
        const element = document.createElement('div');
        element.className = 'collab-cursor';
        element.id = `cursor-${cursor.id}`;
        element.style.left = `${cursor.x}px`;
        element.style.top = `${cursor.y}px`;
        
        element.innerHTML = `
            <svg class="cursor-pointer" width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path d="M5 3L19 12L12 13L9 19L5 3Z" fill="${cursor.color}" stroke="white" stroke-width="1.5"/>
            </svg>
            <div class="cursor-label" style="background: ${cursor.color}">
                ${this.escapeHtml(cursor.name)}
            </div>
        `;
        
        this.container.appendChild(element);
    }

    private updateCursorPosition(cursor: CursorUser): void {
        const element = document.getElementById(`cursor-${cursor.id}`);
        if (element) {
            element.style.left = `${cursor.x}px`;
            element.style.top = `${cursor.y}px`;
        }
    }

    removeCursor(userId: string): void {
        const element = document.getElementById(`cursor-${userId}`);
        if (element) {
            element.remove();
        }
        this.cursors.delete(userId);
    }

    private startCleanup(): void {
        this.cleanupInterval = window.setInterval(() => {
            const now = Date.now();
            const timeout = 5000; // 5 seconds

            this.cursors.forEach((cursor, userId) => {
                if (now - cursor.lastUpdate > timeout) {
                    this.removeCursor(userId);
                }
            });
        }, 1000);
    }

    getCursor(userId: string): CursorUser | undefined {
        return this.cursors.get(userId);
    }

    getAllCursors(): CursorUser[] {
        return Array.from(this.cursors.values());
    }

    clear(): void {
        this.cursors.forEach((_, userId) => {
            this.removeCursor(userId);
        });
        this.cursors.clear();
    }

    destroy(): void {
        this.clear();
        if (this.cleanupInterval) {
            clearInterval(this.cleanupInterval);
        }
    }

    private escapeHtml(text: string): string {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // Highlight user's cursor temporarily
    highlightCursor(userId: string, duration: number = 2000): void {
        const element = document.getElementById(`cursor-${userId}`);
        if (element) {
            element.classList.add('cursor-highlight');
            setTimeout(() => {
                element.classList.remove('cursor-highlight');
            }, duration);
        }
    }

    // Show typing indicator
    showTyping(userId: string, isTyping: boolean): void {
        const element = document.getElementById(`cursor-${userId}`);
        if (element) {
            const label = element.querySelector('.cursor-label');
            if (label) {
                if (isTyping) {
                    label.classList.add('typing');
                    label.innerHTML += ' <span class="typing-dots">...</span>';
                } else {
                    label.classList.remove('typing');
                    const dots = label.querySelector('.typing-dots');
                    if (dots) dots.remove();
                }
            }
        }
    }
}

// Cursor Trail Effect
export class CursorTrail {
    private trails: Array<{ x: number; y: number; timestamp: number }> = [];
    private maxTrails: number = 10;
    private canvas: HTMLCanvasElement;
    private ctx: CanvasRenderingContext2D;
    private animationFrame: number = 0;

    constructor(canvas: HTMLCanvasElement) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d')!;
        this.animate();
    }

    addPoint(x: number, y: number): void {
        this.trails.push({ x, y, timestamp: Date.now() });
        if (this.trails.length > this.maxTrails) {
            this.trails.shift();
        }
    }

    private animate(): void {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        const now = Date.now();
        this.trails = this.trails.filter(trail => now - trail.timestamp < 1000);

        if (this.trails.length > 1) {
            this.ctx.strokeStyle = '#6366f1';
            this.ctx.lineWidth = 2;
            this.ctx.lineCap = 'round';
            this.ctx.lineJoin = 'round';

            this.ctx.beginPath();
            this.ctx.moveTo(this.trails[0].x, this.trails[0].y);

            for (let i = 1; i < this.trails.length; i++) {
                const alpha = i / this.trails.length;
                this.ctx.globalAlpha = alpha * 0.5;
                this.ctx.lineTo(this.trails[i].x, this.trails[i].y);
            }

            this.ctx.stroke();
            this.ctx.globalAlpha = 1;
        }

        this.animationFrame = requestAnimationFrame(() => this.animate());
    }

    destroy(): void {
        if (this.animationFrame) {
            cancelAnimationFrame(this.animationFrame);
        }
    }
}
