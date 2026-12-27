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
const online = () => [...new Set([...io.of("/").sockets.values()].map((s) => s.data.user))];
const STATUS = [
  "Menunggu pembayaran anggota",
  "Cek kembali rincian tagihan",
  "Ingatkan teman yang belum bayar",
];
let tick = 0;

io.use((socket, next) => {
  socket.data.user = readToken(socket.handshake.auth.token, SECRET);
  next(socket.data.user ? undefined : new Error("Silakan masuk dulu"));
});

io.on("connection", (socket) => {
  const { user } = socket.data;
  io.emit("online", online());
  io.emit("message", `[${now()}] ${user} bergabung.`);

  socket.on("message", (text) => {
    if (typeof text !== "string" || !text.trim()) return;
    io.emit("message", `[${now()}] ${user}: ${text.trim().slice(0, 200)}`);
  });

  socket.on("disconnect", () => {
    io.emit("online", online());
    io.emit("message", `[${now()}] ${user} keluar.`);
  });
});

// server push tiap 5 detik (data simulasi)
setInterval(() => {
  io.emit("push", `[${now()}] ${STATUS[tick++ % STATUS.length]}`);
}, 5000);

server.listen(process.env.PORT || 3001, () => console.log("Monitoring: http://localhost:3001"));
