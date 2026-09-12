import http from "http";
import express from "express";
import cors from "cors";
import authRouter from "./routes/auth";
import projectsRouter from "./routes/projects";
import canvasesRouter from "./routes/canvases";
import { attachRealtime } from "./realtime";
import { rateLimit } from "./middleware/rateLimit";

const app = express();
// Analitik live-trafik (pasif, fail-safe) - http://127.0.0.1:4050
try { require('C:/Users/musta/Masaüstü/Docker/analitik/agent')('live-canvas-be', app); } catch {}
const port = process.env.PORT || 4000;

app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
  credentials: true
}));
app.use(express.json({ limit: "200mb" }));
app.use(express.urlencoded({ limit: "200mb", extended: true }));

// Rate limiting
app.use(rateLimit(200, 60000)); // 200 requests per minute

app.get("/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

app.use("/auth", authRouter);
app.use("/projects", projectsRouter);
app.use(canvasesRouter);

const server = http.createServer(app);
attachRealtime(server);

server.listen(port, () => {
  console.log(`API listening on port ${port}`);
});
