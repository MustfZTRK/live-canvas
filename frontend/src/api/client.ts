import type { AuthResponse, Project, CanvasInfo, CanvasData, ProjectRole } from "../types";

export const apiBase = import.meta.env.VITE_API_BASE_URL || "http://localhost:3004";

function getToken(): string | null {
    return localStorage.getItem("liveCanvasToken");
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
    const token = getToken();
    const headers: Record<string, string> = {
        "Content-Type": "application/json",
        ...(options.headers as Record<string, string>),
    };

    if (token) {
        headers["Authorization"] = `Bearer ${token}`;
    }

    const response = await fetch(`${apiBase}${path}`, {
        ...options,
        headers,
    });

    // Handle non-JSON responses (e.g., 413 HTML error pages)
    const contentType = response.headers.get("content-type") || "";
    let data: any;
    if (contentType.includes("application/json")) {
        data = await response.json();
    } else {
        const text = await response.text();
        data = { message: text || `HTTP ${response.status}` };
    }

    if (!response.ok) {
        const err: any = new Error(data.message || "İşlem başarısız");
        err.status = response.status;
        throw err;
    }

    return data as T;
}

export const api = {
    auth: {
        login: (body: Record<string, string>) =>
            request<AuthResponse>("/auth/login", { method: "POST", body: JSON.stringify(body) }),
        register: (body: Record<string, string>) =>
            request<AuthResponse>("/auth/register", { method: "POST", body: JSON.stringify(body) }),
        me: () => request<AuthUser>("/auth/me"),
    },
    projects: {
        list: () => request<Project[]>("/projects"),
        get: (id: string) => request<Project>(`/projects/${id}`),
        create: (name: string, description: string) =>
            request<Project>("/projects", { method: "POST", body: JSON.stringify({ name, description }) }),
        invite: (projectId: string, email: string, role: ProjectRole) =>
            request<void>(`/projects/${projectId}/members`, { method: "POST", body: JSON.stringify({ email, role }) }),
        delete: (projectId: string) => request<void>(`/projects/${projectId}`, { method: "DELETE" }),
    },
    canvases: {
        list: (projectId: string) => request<CanvasInfo[]>(`/projects/${projectId}/canvases`),
        get: (projectId: string, canvasId: string) =>
            request<CanvasInfo>(`/projects/${projectId}/canvases/${canvasId}`),
        create: (projectId: string, name: string, description: string) =>
            request<CanvasInfo>(`/projects/${projectId}/canvases`, { method: "POST", body: JSON.stringify({ name, description }) }),
        update: (projectId: string, canvasId: string, data: CanvasData) =>
            request<CanvasInfo>(`/projects/${projectId}/canvases/${canvasId}`, { method: "PUT", body: JSON.stringify({ data }) }),
        publish: (projectId: string, canvasId: string, active: boolean) =>
            request<CanvasInfo>(`/projects/${projectId}/canvases/${canvasId}/publish`, { method: "POST", body: JSON.stringify({ active }) }),
        getPublic: (token: string) => request<CanvasInfo>(`/public/canvases/${token}`),
    }
};

export type AuthUser = {
    id: string;
    email: string;
    name: string;
};
