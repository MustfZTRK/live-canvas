import { Router } from "express";
import crypto from "crypto";
import { authMiddleware } from "./auth";
import { store } from "../store";
import { ProjectMember } from "./projects";

type CanvasData = {
  items: Array<{
    id: string;
    x: number;
    y: number;
    text: string;
    type?: string;
    url?: string;
    color?: string;
  }>;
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

const router = Router({ mergeParams: true });

function getProjectMembership(
  userId: string,
  projectId: string
): ProjectMember | null {
  const project = store.getProjects()[projectId];
  if (!project) return null;
  return project.members.find((m) => m.userId === userId) ?? null;
}

router.get(
  "/projects/:projectId/canvases",
  authMiddleware,
  (req, res) => {
    const userId = res.locals.userId as string | undefined;
    if (!userId) return res.status(401).json({ message: "Yetkilendirme gerekli" });

    const projectId = String(req.params.projectId);
    const membership = getProjectMembership(userId, projectId);
    if (!membership) {
      return res.status(403).json({ message: "Bu projeye erişim yetkiniz yok" });
    }

    const canvases = store.getCanvases(projectId);
    res.json(canvases);
  }
);

router.post(
  "/projects/:projectId/canvases",
  authMiddleware,
  (req, res) => {
    const userId = res.locals.userId as string | undefined;
    if (!userId) return res.status(401).json({ message: "Yetkilendirme gerekli" });

    const projectId = String(req.params.projectId);
    const membership = getProjectMembership(userId, projectId);

    if (!membership || membership.role === "viewer") {
      return res.status(403).json({ message: "Canvas oluşturma yetkiniz yok" });
    }

    const { name, description } = req.body as {
      name?: string;
      description?: string;
    };

    if (!name) {
      return res.status(400).json({ message: "Canvas adı zorunlu" });
    }

    const canvas: Canvas = {
      id: crypto.randomUUID(),
      projectId,
      name,
      description,
      createdAt: new Date().toISOString(),
      data: { items: [] },
    };

    const list = store.getCanvases(projectId);
    list.push(canvas);
    store.setCanvases(projectId, list);

    res.status(201).json(canvas);
  }
);

router.get(
  "/projects/:projectId/canvases/:canvasId",
  authMiddleware,
  (req, res) => {
    const userId = res.locals.userId as string | undefined;
    const projectId = String(req.params.projectId);
    const membership = getProjectMembership(userId!, projectId);
    if (!membership) {
      return res.status(403).json({ message: "Bu projeye erişim yetkiniz yok" });
    }

    const canvasId = String(req.params.canvasId);
    const canvases = store.getCanvases(projectId);
    const canvas = canvases.find((c) => c.id === canvasId) ?? null;

    if (!canvas) {
      return res.status(404).json({ message: "Canvas bulunamadı" });
    }

    res.json(canvas);
  }
);

router.put(
  "/projects/:projectId/canvases/:canvasId",
  authMiddleware,
  (req, res) => {
    const userId = res.locals.userId as string | undefined;
    const projectId = String(req.params.projectId);
    const membership = getProjectMembership(userId!, projectId);

    if (!membership || membership.role === "viewer") {
      return res.status(403).json({ message: "Canvas güncelleme yetkiniz yok" });
    }

    const canvasId = String(req.params.canvasId);
    const canvases = store.getCanvases(projectId);
    const canvasIndex = canvases.findIndex((c) => c.id === canvasId);

    if (canvasIndex === -1) {
      return res.status(404).json({ message: "Canvas bulunamadı" });
    }

    const { name, description, data } = req.body as {
      name?: string;
      description?: string;
      data?: CanvasData;
    };

    const current = canvases[canvasIndex];
    canvases[canvasIndex] = {
      ...current,
      name: name ?? current.name,
      description: description ?? current.description,
      data: data ?? current.data,
    };

    store.setCanvases(projectId, canvases);
    res.json(canvases[canvasIndex]);
  }
);

router.get("/public/canvases/:token", (req, res) => {
  const token = req.params.token;
  const projects = store.getProjects();

  for (const projectId in projects) {
    const canvases = store.getCanvases(projectId);
    const canvas = canvases.find(c => c.publicToken === token);
    if (canvas) return res.json(canvas);
  }

  res.status(404).json({ message: "Canvas bulunamadı veya paylaşımı kapalı" });
});

router.post(
  "/projects/:projectId/canvases/:canvasId/publish",
  authMiddleware,
  (req, res) => {
    const userId = res.locals.userId as string | undefined;
    const projectId = String(req.params.projectId);
    const canvasId = String(req.params.canvasId);

    const membership = getProjectMembership(userId!, projectId);
    if (!membership || membership.role !== "owner") {
      return res.status(403).json({ message: "Sadece proje sahibi paylaşım ayarı yapabilir" });
    }

    const canvases = store.getCanvases(projectId);
    const canvasIndex = canvases.findIndex(c => c.id === canvasId);
    if (canvasIndex === -1) return res.status(404).json({ message: "Canvas bulunamadı" });

    const { active } = req.body as { active: boolean };

    if (active) {
      canvases[canvasIndex].publicToken = crypto.randomBytes(16).toString("hex");
    } else {
      delete canvases[canvasIndex].publicToken;
    }

    store.setCanvases(projectId, canvases);
    res.json(canvases[canvasIndex]);
  }
);

export default router;
