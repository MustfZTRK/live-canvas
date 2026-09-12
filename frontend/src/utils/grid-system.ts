// Smart Grid System for Canvas
export interface GridConfig {
    size: number;
    enabled: boolean;
    visible: boolean;
    color: string;
    opacity: number;
}

export class GridSystem {
    private config: GridConfig = {
        size: 20,
        enabled: true,
        visible: true,
        color: '#6366f1',
        opacity: 0.1
    };

    constructor(config?: Partial<GridConfig>) {
        if (config) {
            this.config = { ...this.config, ...config };
        }
    }

    snap(value: number): number {
        if (!this.config.enabled) return value;
        return Math.round(value / this.config.size) * this.config.size;
    }

    snapPoint(x: number, y: number): { x: number; y: number } {
        return {
            x: this.snap(x),
            y: this.snap(y)
        };
    }

    snapRect(x: number, y: number, width: number, height: number) {
        return {
            x: this.snap(x),
            y: this.snap(y),
            width: this.snap(width),
            height: this.snap(height)
        };
    }

    drawGrid(ctx: CanvasRenderingContext2D, width: number, height: number, offsetX: number = 0, offsetY: number = 0): void {
        if (!this.config.visible) return;

        ctx.save();
        ctx.strokeStyle = this.config.color;
        ctx.globalAlpha = this.config.opacity;
        ctx.lineWidth = 1;

        const startX = Math.floor(offsetX / this.config.size) * this.config.size;
        const startY = Math.floor(offsetY / this.config.size) * this.config.size;

        // Vertical lines
        for (let x = startX; x < width + offsetX; x += this.config.size) {
            ctx.beginPath();
            ctx.moveTo(x - offsetX, 0);
            ctx.lineTo(x - offsetX, height);
            ctx.stroke();
        }

        // Horizontal lines
        for (let y = startY; y < height + offsetY; y += this.config.size) {
            ctx.beginPath();
            ctx.moveTo(0, y - offsetY);
            ctx.lineTo(width, y - offsetY);
            ctx.stroke();
        }

        ctx.restore();
    }

    setSize(size: number): void {
        this.config.size = Math.max(5, Math.min(100, size));
    }

    setEnabled(enabled: boolean): void {
        this.config.enabled = enabled;
    }

    setVisible(visible: boolean): void {
        this.config.visible = visible;
    }

    toggle(): void {
        this.config.enabled = !this.config.enabled;
    }

    toggleVisibility(): void {
        this.config.visible = !this.config.visible;
    }

    getConfig(): GridConfig {
        return { ...this.config };
    }

    updateConfig(config: Partial<GridConfig>): void {
        this.config = { ...this.config, ...config };
    }

    // Align multiple items to grid
    alignItems(items: Array<{ x: number; y: number; width?: number; height?: number }>): void {
        items.forEach(item => {
            const snapped = this.snapPoint(item.x, item.y);
            item.x = snapped.x;
            item.y = snapped.y;
            
            if (item.width !== undefined) {
                item.width = this.snap(item.width);
            }
            if (item.height !== undefined) {
                item.height = this.snap(item.height);
            }
        });
    }

    // Distribute items evenly
    distributeHorizontally(items: Array<{ x: number; width?: number }>, startX: number, endX: number): void {
        if (items.length < 2) return;
        
        const spacing = (endX - startX) / (items.length - 1);
        items.forEach((item, index) => {
            item.x = this.snap(startX + spacing * index);
        });
    }

    distributeVertically(items: Array<{ y: number; height?: number }>, startY: number, endY: number): void {
        if (items.length < 2) return;
        
        const spacing = (endY - startY) / (items.length - 1);
        items.forEach((item, index) => {
            item.y = this.snap(startY + spacing * index);
        });
    }
}
