import { Router } from "express";
import crypto from "crypto";
import { authMiddleware } from "./auth";
import { store } from "../store";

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

const router = Router();

// List projects where the user is a member
router.get("/", authMiddleware, (_req, res) => {
  const userId = res.locals.userId as string | undefined;
  if (!userId) {
    return res.status(401).json({ message: "Yetkilendirme gerekli" });
  }

  const userProjects = Object.values(store.getProjects()).filter((p) =>
    p.members.some((m) => m.userId === userId)
  );

  res.json(userProjects);
});

// Get a single project
router.get("/:projectId", authMiddleware, (req, res) => {
  const userId = res.locals.userId as string | undefined;
  if (!userId) {
    return res.status(401).json({ message: "Yetkilendirme gerekli" });
  }

  const projectId = req.params.projectId as string;
  const project = store.getProjects()[projectId];

  if (!project) {
    return res.status(404).json({ message: "Proje bulunamadı" });
  }

  const membership = project.members.find((m) => m.userId === userId);
  if (!membership) {
    return res.status(403).json({ message: "Bu projeye erişim yetkiniz yok" });
  }

  res.json(project);
});

// Create a new project
router.post("/", authMiddleware, (req, res) => {
  const userId = res.locals.userId as string | undefined;
  if (!userId) {
    return res.status(401).json({ message: "Yetkilendirme gerekli" });
  }

  const { name, description } = req.body as {
    name?: string;
    description?: string;
  };

  if (!name) {
    return res.status(400).json({ message: "Proje adı zorunlu" });
  }

  const projectId = crypto.randomUUID();
  const project: Project = {
    id: projectId,
    ownerId: userId,
    name,
    description,
    createdAt: new Date().toISOString(),
    members: [{ userId, role: "owner" }],
  };

  store.addProject(project);

  res.status(201).json(project);
});

// Add a member to a project
router.post("/:projectId/members", authMiddleware, (req, res) => {
  const userId = res.locals.userId as string | undefined;
  if (!userId) {
    return res.status(401).json({ message: "Yetkilendirme gerekli" });
  }

  const projectId = req.params.projectId as string;
  const project = store.getProjects()[projectId];

  if (!project) {
    return res.status(404).json({ message: "Proje bulunamadı" });
  }

  // Only owner can add members
  const isOwner = project.ownerId === userId;
  if (!isOwner) {
    return res.status(403).json({ message: "Yetkiniz yok" });
  }

  const { email, role } = req.body as {
    email?: string;
    role?: ProjectRole;
  };

  if (!email || !role) {
    return res.status(400).json({ message: "E-posta ve rol zorunlu" });
  }

  // Find user by email
  const targetUser = Object.values(store.getUsers()).find(
    (u: any) => u.email === email.toLowerCase()
  ) as { id: string; email: string; name: string } | undefined;

  if (!targetUser) {
    return res.status(404).json({ message: "Kullanıcı bulunamadı" });
  }

  // Check if already a member
  if (project.members.some((m) => m.userId === targetUser.id)) {
    return res.status(400).json({ message: "Kullanıcı zaten üye" });
  }

  project.members.push({ userId: targetUser.id, role });
  store.addProject(project);

  res.json({ message: "Üye eklendi", member: { userId: targetUser.id, role } });
});

// Delete a project
router.delete("/:projectId", authMiddleware, (req, res) => {
  const userId = res.locals.userId as string | undefined;
  const projectId = req.params.projectId as string;
  const project = store.getProjects()[projectId];

  if (!project) {
    return res.status(404).json({ message: "Proje bulunamadı" });
  }

  if (project.ownerId !== userId) {
    return res.status(403).json({ message: "Sadece proje sahibi projeyi silebilir" });
  }

  store.deleteProject(projectId);
  res.json({ message: "Proje silindi" });
});

export default router;
