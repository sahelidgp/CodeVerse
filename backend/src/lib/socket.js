import { Server } from "socket.io";
import Session from "../models/Session.js";

// In-memory live room cache for instant sync + debounced DB persistence
const roomState = new Map();
const persistTimers = new Map();

async function getOrLoadRoom(sessionId) {
  if (roomState.has(sessionId)) {
    return roomState.get(sessionId);
  }

  let code = "";
  let language = "javascript";
  try {
    const session = await Session.findById(sessionId).select("code language").lean();
    if (session) {
      code = session.code || "";
      language = session.language || "javascript";
    }
  } catch (error) {
    console.error("Error loading room state from DB:", error.message);
  }

  const state = { code, language, stdin: "", output: null };
  roomState.set(sessionId, state);
  return state;
}

function schedulePersist(sessionId, fields) {
  if (persistTimers.has(sessionId)) {
    clearTimeout(persistTimers.get(sessionId));
  }

  const timer = setTimeout(async () => {
    persistTimers.delete(sessionId);
    try {
      await Session.findByIdAndUpdate(sessionId, fields);
    } catch (error) {
      console.error("Error persisting session state:", error.message);
    }
  }, 800);

  persistTimers.set(sessionId, timer);
}

function broadcastPresence(io, sessionId, excludeSocketId = null) {
  const room = io.sockets.adapter.rooms.get(sessionId);
  if (!room) {
    io.to(sessionId).emit("room-presence", { onlineCount: 0 });
    return;
  }

  const uniqueUsers = new Set();
  for (const socketId of room) {
    if (socketId === excludeSocketId) continue;
    const sock = io.sockets.sockets.get(socketId);
    uniqueUsers.add(sock?.data?.userId || socketId);
  }

  io.to(sessionId).emit("room-presence", { onlineCount: uniqueUsers.size });
}

export function initSocket(httpServer, allowedOrigins) {
  const io = new Server(httpServer, {
    cors: {
      origin: allowedOrigins,
      credentials: true,
      methods: ["GET", "POST"],
    },
  });

  io.on("connection", (socket) => {
    socket.on("join-session", async ({ sessionId, userId }) => {
      if (!sessionId) return;
      socket.data.sessionId = sessionId;
      if (userId) socket.data.userId = userId;

      socket.join(sessionId);
      const state = await getOrLoadRoom(sessionId);
      socket.emit("session-state", state);
      broadcastPresence(io, sessionId);
    });

    socket.on("disconnecting", () => {
      for (const roomId of socket.rooms) {
        if (roomId !== socket.id) {
          broadcastPresence(io, roomId, socket.id);
        }
      }
    });

    socket.on("code-change", async ({ sessionId, code, senderId }) => {
      if (!sessionId || typeof code !== "string") return;
      const state = await getOrLoadRoom(sessionId);
      state.code = code;
      socket.to(sessionId).emit("code-update", { code, senderId });
      schedulePersist(sessionId, { code, language: state.language });
    });

    socket.on("language-change", async ({ sessionId, language, senderId }) => {
      if (!sessionId || !language) return;
      const state = await getOrLoadRoom(sessionId);
      state.language = language;
      socket.to(sessionId).emit("language-update", { language, senderId });
      schedulePersist(sessionId, { language });
    });

    socket.on("stdin-change", async ({ sessionId, stdin, senderId }) => {
      if (!sessionId || typeof stdin !== "string") return;
      const state = await getOrLoadRoom(sessionId);
      state.stdin = stdin;
      socket.to(sessionId).emit("stdin-update", { stdin, senderId });
    });

    socket.on("output-change", async ({ sessionId, output, senderId }) => {
      if (!sessionId) return;
      const state = await getOrLoadRoom(sessionId);
      state.output = output;
      socket.to(sessionId).emit("output-update", { output, senderId });
    });

    socket.on("question-updated", ({ sessionId }) => {
      if (!sessionId) return;
      socket.to(sessionId).emit("question-refresh");
    });
  });

  return io;
}
