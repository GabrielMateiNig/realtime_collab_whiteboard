const Y = require('yjs');
const { WebsocketProvider } = require('y-websocket/bin/utils');

module.exports = function setupCRDT() {
  const doc = new Y.Doc();
  const clients = new Map();

  return {
    connectClient: (id, ws) => {
      const awareness = new Map();
      clients.set(id, ws);

      const updateHandler = update => {
        for (let [clientId, clientWs] of clients) {
          if (clientId !== id && clientWs.readyState === 1) {
            clientWs.send(JSON.stringify({ type: 'update', update }));
          }
        }
      };

      ws.on('message', message => {
        const msg = JSON.parse(message);
        if (msg.type === 'update') {
          Y.applyUpdate(doc, new Uint8Array(msg.update));
          updateHandler(msg.update);
        }
      });
    },
    disconnectClient: id => {
      clients.delete(id);
    }
  };
};
