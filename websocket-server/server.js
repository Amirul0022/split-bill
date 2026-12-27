const express = require("express");
const http = require("http");
const path = require("path");
const { Server } = require("socket.io");
const { readToken } = require("./token");

const SECRET = process.env.SECRET_TOKEN || "";
if (SECRET.length < 16) throw new Error("SECRET_TOKEN wajib diisi, minimal 16 karakter");

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "http://localhost:3000" } });
app.use(express.static(path.join(__dirname, "public")));

const now = () => new Date().toLocaleTimeString("en-GB");
// hanya socket di ruang yang sama
const members = (room) => [...io.of("/").sockets.values()].filter((s) => s.data.room === room);
const online = (room) => [...new Set(members(room).map((s) => s.data.user))];
const STATUS = [
  "Menunggu pembayaran anggota",
  "Cek kembali rincian tagihan",
  "Ingatkan teman yang belum bayar",
];
let tick = 0;

io.use((socket, next) => {
  const { token, room } = socket.handshake.auth;
  socket.data.user = readToken(token, SECRET);
  if (!socket.data.user) return next(new Error("Silakan masuk dulu"));
  socket.data.room = String(room || "").trim().toLowerCase();
  if (!/^[a-z0-9-]{3,30}$/.test(socket.data.room)) return next(new Error("Kode ruang tidak valid"));
  next();
});

io.on("connection", (socket) => {
  const { user, room } = socket.data;
  const send = (event, data) => members(room).forEach((s) => s.emit(event, data));
  // "bergabung" dan "keluar" hanya untuk tab pertama dan terakhir milik akun ini
  const tabs = () => members(room).filter((s) => s.data.user === user).length;
  send("online", online(room));
  if (tabs() === 1) send("message", `[${now()}] ${user} bergabung.`);

  socket.on("message", (text) => {
    if (typeof text !== "string" || !text.trim()) return;
    send("message", `[${now()}] ${user}: ${text.trim().slice(0, 200)}`);
  });

  socket.on("disconnect", () => {
    send("online", online(room));
    if (tabs() === 0) send("message", `[${now()}] ${user} keluar.`);
  });
});

// server push tiap 5 detik (data simulasi)
setInterval(() => {
  io.emit("push", `[${now()}] ${STATUS[tick++ % STATUS.length]}`);
}, 5000);

server.listen(process.env.PORT || 3001, () => console.log("Monitoring: http://localhost:3001"));
