const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const setupCRDT = require('./lib/crdt');
const { v4: uuidv4 } = require('uuid');

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

const boards = new Map(); // roomID -> crdt instance

wss.on('connection', function connection(ws, req) {
  let roomId = null;
  let userId = uuidv4();
  let crdt = null;

  ws.on('message', function incoming(data) {
    const msg = JSON.parse(data);
    if (msg.type === 'join') {
      roomId = msg.roomId;
      if (!boards.has(roomId)) boards.set(roomId, setupCRDT());
      crdt = boards.get(roomId);
      crdt.connectClient(userId, ws);
      ws.send(JSON.stringify({ type: 'joined', userId }));
    }
  });

  ws.on('close', () => {
    if (crdt) crdt.disconnectClient(userId);
  });
});

server.listen(8080, () => {
  console.log('Server running on port 8080');
});
