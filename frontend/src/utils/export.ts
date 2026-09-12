// Export/Import Utilities
import type { CanvasItem } from "../types";

export interface CanvasExport {
    version: string;
    name: string;
    exportDate: string;
    items: CanvasItem[];
    drawing?: string;
}

export function exportCanvasAsJSON(name: string, items: CanvasItem[], drawing?: string): void {
    const data: CanvasExport = {
        version: "1.0",
        name,
        exportDate: new Date().toISOString(),
        items,
        drawing
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${name}-${Date.now()}.json`;
    link.click();
    URL.revokeObjectURL(url);
}

export function importCanvasFromJSON(file: File): Promise<CanvasExport> {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        
        reader.onload = (e) => {
            try {
                const data = JSON.parse(e.target?.result as string) as CanvasExport;
                
                if (!data.items || !Array.isArray(data.items)) {
                    throw new Error("Geçersiz canvas dosyası");
                }
                
                resolve(data);
            } catch (err) {
                reject(new Error("Dosya okunamadı veya geçersiz format"));
            }
        };
        
        reader.onerror = () => reject(new Error("Dosya okuma hatası"));
        reader.readAsText(file);
    });
}

export async function exportCanvasAsPNG(
    canvas: HTMLCanvasElement,
    items: HTMLElement[],
    name: string,
    scale: number = 2
): Promise<void> {
    const tempCanvas = document.createElement("canvas");
    const ctx = tempCanvas.getContext("2d");
    if (!ctx) return;

    // Calculate bounds
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    
    items.forEach(item => {
        const rect = item.getBoundingClientRect();
        minX = Math.min(minX, rect.left);
        minY = Math.min(minY, rect.top);
        maxX = Math.max(maxX, rect.right);
        maxY = Math.max(maxY, rect.bottom);
    });

    const width = Math.max(800, maxX - minX + 100);
    const height = Math.max(600, maxY - minY + 100);

    tempCanvas.width = width * scale;
    tempCanvas.height = height * scale;
    ctx.scale(scale, scale);

    // Background
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(0, 0, width, height);

    // Draw canvas content
    ctx.drawImage(canvas, 0, 0);

    // Export
    tempCanvas.toBlob((blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `${name}-${Date.now()}.png`;
        link.click();
        URL.revokeObjectURL(url);
    }, "image/png");
}

export function exportCanvasAsPDF(name: string, items: CanvasItem[]): void {
    // Simple text-based PDF export
    const content = items
        .filter(item => item.text)
        .map(item => `${item.text} (${item.type || "note"})`)
        .join("\n\n");

    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${name}-${Date.now()}.txt`;
    link.click();
    URL.revokeObjectURL(url);
}
