// Canvas Templates
import type { CanvasItem } from "../types";

export interface Template {
    id: string;
    name: string;
    description: string;
    icon: string;
    items: CanvasItem[];
}

export const templates: Template[] = [
    {
        id: "brainstorm",
        name: "Beyin Fırtınası",
        description: "Fikir toplama ve organize etme",
        icon: "💡",
        items: [
            { id: crypto.randomUUID(), x: 100, y: 100, text: "Ana Fikir", color: "#fef08a", type: "note" },
            { id: crypto.randomUUID(), x: 300, y: 100, text: "Alt Fikir 1", color: "#bbf7d0", type: "note" },
            { id: crypto.randomUUID(), x: 500, y: 100, text: "Alt Fikir 2", color: "#bfdbfe", type: "note" },
            { id: crypto.randomUUID(), x: 300, y: 250, text: "Detay", color: "#fecaca", type: "note" },
        ]
    },
    {
        id: "kanban",
        name: "Kanban Tahtası",
        description: "Görev yönetimi ve takip",
        icon: "📋",
        items: [
            { id: crypto.randomUUID(), x: 100, y: 50, text: "Yapılacak", color: "#fef08a", type: "note" },
            { id: crypto.randomUUID(), x: 350, y: 50, text: "Devam Eden", color: "#bfdbfe", type: "note" },
            { id: crypto.randomUUID(), x: 600, y: 50, text: "Tamamlandı", color: "#bbf7d0", type: "note" },
            { id: crypto.randomUUID(), x: 100, y: 150, text: "Görev 1", color: "#ffffff", type: "note" },
            { id: crypto.randomUUID(), x: 350, y: 150, text: "Görev 2", color: "#ffffff", type: "note" },
        ]
    },
    {
        id: "research",
        name: "Araştırma Panosu",
        description: "Kaynak toplama ve analiz",
        icon: "🔍",
        items: [
            { id: crypto.randomUUID(), x: 100, y: 100, text: "Araştırma Konusu", color: "#ddd6fe", type: "note" },
            { id: crypto.randomUUID(), x: 100, y: 250, text: "Kaynak 1", color: "#fef08a", type: "note" },
            { id: crypto.randomUUID(), x: 300, y: 250, text: "Kaynak 2", color: "#bbf7d0", type: "note" },
            { id: crypto.randomUUID(), x: 500, y: 250, text: "Kaynak 3", color: "#bfdbfe", type: "note" },
            { id: crypto.randomUUID(), x: 100, y: 400, text: "Sonuçlar", color: "#fecaca", type: "note" },
        ]
    },
    {
        id: "timeline",
        name: "Zaman Çizelgesi",
        description: "Proje planı ve milestone'lar",
        icon: "📅",
        items: [
            { id: crypto.randomUUID(), x: 100, y: 200, text: "Başlangıç", color: "#bbf7d0", type: "note" },
            { id: crypto.randomUUID(), x: 300, y: 200, text: "Milestone 1", color: "#bfdbfe", type: "note" },
            { id: crypto.randomUUID(), x: 500, y: 200, text: "Milestone 2", color: "#fef08a", type: "note" },
            { id: crypto.randomUUID(), x: 700, y: 200, text: "Bitiş", color: "#fecaca", type: "note" },
        ]
    },
    {
        id: "mindmap",
        name: "Zihin Haritası",
        description: "Kavram ve ilişki haritası",
        icon: "🧠",
        items: [
            { id: crypto.randomUUID(), x: 400, y: 200, text: "Merkez Konu", color: "#ddd6fe", type: "note" },
            { id: crypto.randomUUID(), x: 200, y: 100, text: "Dal 1", color: "#fef08a", type: "note" },
            { id: crypto.randomUUID(), x: 600, y: 100, text: "Dal 2", color: "#bbf7d0", type: "note" },
            { id: crypto.randomUUID(), x: 200, y: 300, text: "Dal 3", color: "#bfdbfe", type: "note" },
            { id: crypto.randomUUID(), x: 600, y: 300, text: "Dal 4", color: "#fecaca", type: "note" },
        ]
    },
    {
        id: "empty",
        name: "Boş Pano",
        description: "Sıfırdan başla",
        icon: "⬜",
        items: []
    }
];

export function getTemplate(id: string): Template | undefined {
    return templates.find(t => t.id === id);
}
