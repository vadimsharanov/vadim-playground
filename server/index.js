const { Server } = require("socket.io");

const PORT = Number(process.env.PORT) || 3001;
const io = new Server(PORT, { cors: { origin: "*" } });

/** @typedef {{ id: string, name: string, peerId: string | null }} User */

/** @type {Map<string, User>} */
const users = new Map();

function publicUsers() {
  return [...users.values()].map(({ id, name, peerId }) => ({
    id,
    name,
    inCall: Boolean(peerId),
  }));
}

function broadcastUsers() {
  io.emit("users", publicUsers());
}

function clearCall(userId) {
  const user = users.get(userId);
  if (!user?.peerId) return;
  const peerId = user.peerId;
  user.peerId = null;
  const peer = users.get(peerId);
  if (peer?.peerId === userId) {
    peer.peerId = null;
  }
  io.to(peerId).emit("hangup", { from: userId });
}

io.on("connection", (socket) => {
  socket.on("register", ({ name }) => {
    const trimmed = String(name ?? "").trim().slice(0, 32);
    if (!trimmed) {
      socket.emit("register-failed", { reason: "name" });
      return;
    }
    users.set(socket.id, { id: socket.id, name: trimmed, peerId: null });
    socket.emit("registered", { id: socket.id, name: trimmed });
    broadcastUsers();
  });

  socket.on("call", ({ to }) => {
    const fromUser = users.get(socket.id);
    const toUser = users.get(to);
    if (!fromUser || !toUser) {
      socket.emit("call-failed", { reason: "offline" });
      return;
    }
    if (fromUser.peerId || toUser.peerId) {
      socket.emit("call-failed", { reason: "busy" });
      return;
    }
    io.to(to).emit("incoming-call", { from: socket.id, name: fromUser.name });
  });

  socket.on("call-accepted", ({ to }) => {
    const fromUser = users.get(socket.id);
    const toUser = users.get(to);
    if (!fromUser || !toUser) {
      socket.emit("call-failed", { reason: "offline" });
      return;
    }
    fromUser.peerId = to;
    toUser.peerId = socket.id;
    io.to(to).emit("call-accepted", { from: socket.id, name: fromUser.name });
    broadcastUsers();
  });

  socket.on("call-rejected", ({ to }) => {
    io.to(to).emit("call-rejected", { from: socket.id });
  });

  socket.on("offer", ({ to, sdp }) => {
    io.to(to).emit("offer", { from: socket.id, sdp });
  });

  socket.on("answer", ({ to, sdp }) => {
    io.to(to).emit("answer", { from: socket.id, sdp });
  });

  socket.on("ice", ({ to, candidate }) => {
    io.to(to).emit("ice", { from: socket.id, candidate });
  });

  socket.on("hangup", ({ to }) => {
    const me = users.get(socket.id);
    if (me) me.peerId = null;
    const other = users.get(to);
    if (other?.peerId === socket.id) other.peerId = null;
    io.to(to).emit("hangup", { from: socket.id });
    broadcastUsers();
  });

  socket.on("disconnect", () => {
    clearCall(socket.id);
    users.delete(socket.id);
    broadcastUsers();
  });
});

console.log(`Signaling server running on :${PORT}`);
