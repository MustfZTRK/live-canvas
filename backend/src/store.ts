import fs from "fs";
import path from "path";
import { User } from "./routes/auth";
import { Project } from "./routes/projects";

// Shared types for the store
type CanvasData = {
    items: any[];
    drawing?: string;
};

type Canvas = {
    id: string;
    projectId: string;
    name: string;
    description?: string;
    createdAt: string;
    data?: CanvasData;
    publicToken?: string;
};

type StoreData = {
    users: Record<string, User>;
    projects: Record<string, Project>;
    canvases: Record<string, Canvas[]>;
};

const DATA_FILE = path.join(process.cwd(), "data.json");

class Store {
    private data: StoreData = {
        users: {},
        projects: {},
        canvases: {}
    };

    constructor() {
        this.load();
    }

    private load() {
        try {
            if (fs.existsSync(DATA_FILE)) {
                const content = fs.readFileSync(DATA_FILE, "utf-8");
                this.data = JSON.parse(content);
            }
        } catch (err) {
            console.error("Store yüklenemedi:", err);
        }
    }

    private save() {
        try {
            fs.writeFileSync(DATA_FILE, JSON.stringify(this.data, null, 2));
        } catch (err) {
            console.error("Store kaydedilemedi:", err);
        }
    }

    // User methods
    getUsers() { return this.data.users; }
    addUser(user: User) {
        this.data.users[user.email.toLowerCase()] = user;
        this.save();
    }

    // Project methods
    getProjects() { return this.data.projects; }
    addProject(project: Project) {
        this.data.projects[project.id] = project;
        this.save();
    }
    deleteProject(projectId: string) {
        delete this.data.projects[projectId];
        delete this.data.canvases[projectId];
        this.save();
    }

    // Canvas methods
    getCanvases(projectId: string) { return this.data.canvases[projectId] || []; }
    setCanvases(projectId: string, canvases: Canvas[]) {
        this.data.canvases[projectId] = canvases;
        this.save();
    }
}

export const store = new Store();
