import 'dotenv/config';
import http from 'node:http';
import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import { createApp } from './app.js';
import { initDb, db } from './services/store.js';
import { SECRET } from './middleware/auth.js';
const port = process.env.PORT || 4200;
const app = createApp();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: process.env.CLIENT_ORIGIN || true, credentials: true } });
io.use((socket, next) => {
  const cookie = socket.handshake.headers.cookie || '';
  const token = (cookie.match(/haven_token=([^;]+)/) || [])[1];
  if (!token) return next(new Error('unauthorized'));
  try { const payload = jwt.verify(decodeURIComponent(token), SECRET()); socket.user = db.users.find(u => u.id === payload.sub); next(); }
  catch { next(new Error('unauthorized')); }
});
io.on('connection', socket => { if (socket.user) socket.join('user:' + socket.user.id); socket.emit('connected', { note: 'Realtime messaging channel. REST fallback remains available.' }); });
app.set('io', io);
initDb().then(info => server.listen(port, () => console.log(`Haven Estates listening on ${port} (${info.mode})`)))
  .catch(err => { console.error('Database init failed', err.message); process.exit(1); });
