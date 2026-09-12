export type AuthUser = {
    id: string;
    email: string;
    name: string;
};

export type AuthResponse = {
    token: string;
    user: AuthUser;
};

export type ProjectRole = "owner" | "editor" | "viewer";

export type ProjectMember = {
    userId: string;
    role: ProjectRole;
};

export type Project = {
    id: string;
    ownerId: string;
    name: string;
    description?: string;
    createdAt: string;
    members: ProjectMember[];
};

export type CanvasItem = {
    id: string;
    x: number;
    y: number;
    text: string;
    type?: "note" | "embed" | "link" | "image";
    url?: string;
    color?: string;
    metadata?: any;
    size?: "small" | "medium" | "large";
    tags?: string[];
    locked?: boolean;
};

export type CanvasData = {
    items: CanvasItem[];
    drawing?: string; // Base64 or serialized paths
};

export type CanvasInfo = {
    id: string;
    projectId: string;
    name: string;
    description?: string;
    createdAt: string;
    data?: CanvasData;
    publicToken?: string;
};
