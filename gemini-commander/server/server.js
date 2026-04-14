/**
 * @file server.js
 * @description Express and Socket.IO backend for Gemini Commander PTY streaming.
 * @module server
 */

require('dotenv').config();

const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const { PtyManager } = require('./ptyManager');
const { parseChunk } = require('./streamParser');

const app = express();
const port = process.env.PORT || 4000;

app.use(cors({ origin: 'http://localhost:3000' }));
app.use(express.json());

app.get('/health', (_req, res) => {
  res.status(200).json({ status: 'ok' });
});

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: 'http://localhost:3000',
    methods: ['GET', 'POST']
  }
});

io.on('connection', (socket) => {
  console.log(`[socket] connected id=${socket.id}`);
  const ptyManager = new PtyManager();

  ptyManager.on('data', (data) => {
    socket.emit('pty:data', { data });

    const parsedEvents = parseChunk(data);
    for (const event of parsedEvents) {
      if (event.type === 'tool:active') {
        socket.emit('tool:active', { name: event.name, status: event.status });
      }

      if (event.type === 'checkpoint:saved') {
        socket.emit('checkpoint:saved', { tag: event.tag, timestamp: event.timestamp });
      }
    }
  });

  ptyManager.on('exit', ({ code, signal }) => {
    socket.emit('pty:exit', { code, signal });
  });

  socket.on('pty:spawn', ({ model, yolo, cols, rows }) => {
    try {
      const safeCols = Number.isFinite(cols) ? cols : 120;
      const safeRows = Number.isFinite(rows) ? rows : 30;
      const details = ptyManager.spawn({
        model,
        yolo,
        cols: safeCols,
        rows: safeRows
      });

      console.log(`[pty] spawn command=${details.bin} args=${JSON.stringify(details.args)}`);
      console.log(`[pty] pid=${details.pid}`);

      socket.emit('pty:ready', {});
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown spawn error';
      console.error(`[pty] spawn failed socket=${socket.id} error=${message}`);
      socket.emit('pty:exit', { code: -1, signal: 'SPAWN_FAILED' });
    }
  });

  socket.on('pty:input', ({ data }) => {
    try {
      ptyManager.write(data);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown write error';
      socket.emit('pty:data', { data: `\r\n[server] ${message}\r\n` });
    }
  });

  socket.on('pty:resize', ({ cols, rows }) => {
    ptyManager.resize(cols, rows);
  });

  socket.on('pty:kill', () => {
    ptyManager.kill();
  });

  socket.on('checkpoint:load', ({ tag }) => {
    try {
      ptyManager.write(`/chat resume ${tag}\n`);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown checkpoint error';
      socket.emit('pty:data', { data: `\r\n[server] ${message}\r\n` });
    }
  });

  socket.on('file:inject', ({ path }) => {
    try {
      ptyManager.write(`@${path}\n`);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown file inject error';
      socket.emit('pty:data', { data: `\r\n[server] ${message}\r\n` });
    }
  });

  socket.on('disconnect', () => {
    console.log(`[socket] disconnected id=${socket.id}`);
    ptyManager.kill();
  });
});

server.listen(port, () => {
  console.log(`gemini-commander server listening on :${port}`);
});
