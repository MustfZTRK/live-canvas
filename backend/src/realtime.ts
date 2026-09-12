import { WebSocketServer, WebSocket } from "ws";
import type { Server } from "http";

type ClientInfo = {
  socket: WebSocket;
  canvasId: string;
};

const clients = new Set<ClientInfo>();

export function attachRealtime(server: Server) {
  const wss = new WebSocketServer({ server, path: "/ws" });

  wss.on("connection", (socket: WebSocket, request) => {
    const url = new URL(request.url ?? "", "http://localhost");
    const canvasId = url.searchParams.get("canvasId") ?? "";
    if (!canvasId) {
      socket.close();
      return;
    }

    const info: ClientInfo = { socket, canvasId };
    clients.add(info);

    socket.on("message", (data, isBinary) => {
      for (const client of clients) {
        if (client === info || client.canvasId !== canvasId) continue;
        if (client.socket.readyState === WebSocket.OPEN) {
          client.socket.send(data, { binary: isBinary });
        }
      }
    });

    socket.on("close", () => {
      clients.delete(info);
    });
  });
}
