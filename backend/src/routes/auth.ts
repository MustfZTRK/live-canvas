import { Router, type Request, type Response, type NextFunction } from "express";
import crypto from "crypto";
import jwt from "jsonwebtoken";
import { store } from "../store";

export type User = {
  id: string;
  email: string;
  name: string;
  passwordHash: string;
};

const router = Router();

const jwtSecret = process.env.JWT_SECRET || "dev-secret-change-this";

function hashPassword(password: string) {
  return crypto.createHash("sha256").update(password).digest("hex");
}

function createToken(user: User) {
  return jwt.sign(
    {
      sub: user.id,
      email: user.email,
      name: user.name,
    },
    jwtSecret,
    { expiresIn: "7d" }
  );
}

export function authMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Yetkilendirme gerekli" });
  }

  const token = authHeader.substring("Bearer ".length);

  try {
    const payload = jwt.verify(token, jwtSecret);
    if (
      typeof payload !== "object" ||
      payload === null ||
      typeof (payload as { sub?: unknown }).sub !== "string"
    ) {
      return res.status(401).json({ message: "Geçersiz token" });
    }

    const userId = (payload as { sub: string }).sub;
    res.locals.userId = userId;
    next();
  } catch {
    return res
      .status(401)
      .json({ message: "Geçersiz veya süresi dolmuş token" });
  }
}

router.post("/register", (req, res) => {
  const { email, password, name } = req.body as {
    email?: string;
    password?: string;
    name?: string;
  };

  if (!email || !password || !name) {
    return res.status(400).json({ message: "Zorunlu alanlar eksik" });
  }

  if (password.length < 6) {
    return res
      .status(400)
      .json({ message: "Parola en az 6 karakter olmalı" });
  }

  const existing = store.getUsers()[email.toLowerCase()];
  if (existing) {
    return res.status(409).json({ message: "Bu e-posta ile kullanıcı var" });
  }

  const id = crypto.randomUUID();
  const user: User = {
    id,
    email: email.toLowerCase(),
    name,
    passwordHash: hashPassword(password),
  };

  store.addUser(user);

  const token = createToken(user);

  res.status(201).json({
    token,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
    },
  });
});

router.post("/login", (req, res) => {
  const { email, password } = req.body as {
    email?: string;
    password?: string;
  };

  if (!email || !password) {
    return res.status(400).json({ message: "E-posta ve parola zorunlu" });
  }

  const user = store.getUsers()[email.toLowerCase()];
  if (!user) {
    return res.status(401).json({ message: "Geçersiz kimlik bilgileri" });
  }

  const passwordHash = hashPassword(password);
  if (passwordHash !== user.passwordHash) {
    return res.status(401).json({ message: "Geçersiz kimlik bilgileri" });
  }

  const token = createToken(user);

  res.json({
    token,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
    },
  });
});

router.get("/me", authMiddleware, (_req, res) => {
  const userId = res.locals.userId as string | undefined;
  if (!userId) {
    return res.status(401).json({ message: "Yetkilendirme gerekli" });
  }

  const user = Object.values(store.getUsers()).find((u) => u.id === userId) ?? null;

  if (!user) {
    return res.status(404).json({ message: "Kullanıcı bulunamadı" });
  }

  res.json({
    id: user.id,
    email: user.email,
    name: user.name,
  });
});

export default router;
