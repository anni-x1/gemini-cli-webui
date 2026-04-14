/**
 * @file SocketContext.tsx
 * @description React context provider for one shared Socket.IO client instance.
 * @module SocketContext
 */

'use client';

import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { io, Socket } from 'socket.io-client';

interface SocketContextValue {
  socket: Socket | null;
}

const SocketContext = createContext<SocketContextValue>({ socket: null });

export function SocketProvider({ children }: { children: React.ReactNode }) {
  const [socket, setSocket] = useState<Socket | null>(null);

  useEffect(() => {
    const nextSocket = io('http://localhost:4000', {
      transports: ['websocket', 'polling']
    });

    setSocket(nextSocket);

    return () => {
      nextSocket.disconnect();
      setSocket(null);
    };
  }, []);

  const value = useMemo(() => ({ socket }), [socket]);

  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>;
}

export function useSocket(): Socket {
  const context = useContext(SocketContext);

  if (!context.socket) {
    throw new Error('Socket is not connected yet. Ensure useSocket is used inside SocketProvider.');
  }

  return context.socket;
}
