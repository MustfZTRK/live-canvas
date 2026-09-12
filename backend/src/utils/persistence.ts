import fs from "fs";
import path from "path";

const DATA_FILE = path.join(process.cwd(), "data.json");

export function saveToDisk(data: any) {
    try {
        fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
    } catch (err) {
        console.error("Fatura diske yazılamadı:", err);
    }
}

export function loadFromDisk(): any {
    try {
        if (fs.existsSync(DATA_FILE)) {
            const content = fs.readFileSync(DATA_FILE, "utf-8");
            return JSON.parse(content);
        }
    } catch (err) {
        console.error("Veri diskten okunamadı:", err);
    }
    return null;
}
