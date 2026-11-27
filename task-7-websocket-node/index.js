
import dotenv from "dotenv";
import http from "http";
import WebSocket, { WebSocketServer } from "ws";
import jwt from "jsonwebtoken";

dotenv.config();

const PORT = process.env.PORT || 8000;
const JWT_SECRET = process.env.JWT_SECRET;
const HB_INTRVL = Number(process.env.HB_INTRVL || 30000);

const server = http.createServer();
const wss = new WebSocketServer({ noServer: true });

// userId :- Set of WebSocket connections
const users = new Map();

// Authenticating connection
server.on("upgrade", (req, socket, head) => {
  const token = new URL(req.url, `http://${req.headers.host}`)
    .searchParams.get("token");

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const userId = decoded.userId;

    if (!userId) throw new Error("Invalid user");

    wss.handleUpgrade(req, socket, head, (ws) => {
      ws.userId = String(userId);
      ws.isAlive = true;

      // Added socket to user
      if (!users.has(ws.userId)) {
        users.set(ws.userId, new Set());
      }

      users.get(ws.userId).add(ws);

      wss.emit("connection", ws);
    });

  } catch (err) {
    socket.write("HTTP/1.1 401 Unauthorized\r\n\r\n");
    socket.destroy();
  }
});

// Connection handler
wss.on("connection", (ws) => {
  console.log(`User ${ws.userId} connected`);

  ws.on("pong", () => {
    ws.isAlive = true;
  });

  ws.on("message", (data) => {
    console.log("Received:", data.toString());
  });

  ws.on("close", () => {
    const sockets = users.get(ws.userId);

    if (sockets) {
      sockets.delete(ws);

      if (sockets.size === 0) {
        users.delete(ws.userId);
      }
    }

    console.log(`User ${ws.userId} disconnected`);
  });

  ws.on("error", console.error);

  ws.send(JSON.stringify({
    type: "CONNECTED",
    message: "Connected successfully"
  }));
});

// Sending to a specific user (all their tabs)
function sendToUser(userId, payload) {
  const sockets = users.get(String(userId));

  if (!sockets) return;

  for (const ws of sockets) {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(payload));
    }
  }
}

// Broadcasting to everyone
function broadcast(payload) {
  for (const sockets of users.values()) {
    for (const ws of sockets) {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify(payload));
      }
    }
  }
}

// Ping/pong heartbeat
const heartbeat = setInterval(() => {
  for (const ws of wss.clients) {
    if (!ws.isAlive) {
      ws.terminate();
      continue;
    }

    ws.isAlive = false;
    ws.ping();
  }
}, HB_INTRVL);

server.listen(PORT, () => {
  console.log(`WebSocket server running on port ${PORT}`);
});

export { sendToUser, broadcast };
