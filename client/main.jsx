import React from 'react';
import { createRoot } from 'react-dom/client';

function App() {
  const canvasRef = React.useRef(null);
  const [roomId, setRoomId] = React.useState(() => window.location.hash.slice(1) || Math.random().toString(36).substr(2, 8));

  React.useEffect(() => {
    window.location.hash = roomId;
    const ws = new WebSocket('ws://localhost:8080');
    ws.onopen = () => {
      ws.send(JSON.stringify({ type: 'join', roomId }));
    };
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const draw = e => {
      ctx.lineTo(e.clientX, e.clientY);
      ctx.stroke();
    };

    canvas.addEventListener('mousedown', e => {
      ctx.beginPath();
      ctx.moveTo(e.clientX, e.clientY);
      canvas.addEventListener('mousemove', draw);
    });

    canvas.addEventListener('mouseup', () => {
      canvas.removeEventListener('mousemove', draw);
    });
  }, [roomId]);

  return (
    <canvas ref={canvasRef} style={{ display: 'block', background: '#fff' }}></canvas>
  );
}

createRoot(document.getElementById('root')).render(<App />);
