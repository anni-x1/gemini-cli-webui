/**
 * @file TerminalPanel.tsx
 * @description Interactive Xterm terminal panel wired to PTY socket events.
 * @module TerminalPanel
 */

'use client';

import { useEffect, useRef } from 'react';
import { Terminal } from '@xterm/xterm';
import { FitAddon } from '@xterm/addon-fit';
import { useSocket } from '../context/SocketContext';
import { PtyDataPayload } from '../types';

export default function TerminalPanel() {
  const socket = useSocket();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const terminalRef = useRef<Terminal | null>(null);
  const fitAddonRef = useRef<FitAddon | null>(null);

  useEffect(() => {
    let disposed = false;

    const bootstrap = async () => {
      await import('@xterm/xterm/css/xterm.css');
      if (!rootRef.current || disposed) {
        return;
      }

      const terminal = new Terminal({
        theme: {
          background: '#0d1117',
          foreground: '#3fb950'
        },
        cursorBlink: true,
        fontFamily: 'JetBrains Mono, Cascadia Code, Fira Code, monospace',
        fontSize: 14,
        convertEol: true,
        scrollback: 5000
      });

      const fitAddon = new FitAddon();
      terminal.loadAddon(fitAddon);
      terminal.open(rootRef.current);
      fitAddon.fit();

      terminalRef.current = terminal;
      fitAddonRef.current = fitAddon;

      terminal.onData((data: string) => {
        socket.emit('pty:input', { data });
      });

      socket.emit('pty:spawn', {
        cols: terminal.cols,
        rows: terminal.rows
      });

      const onPtyData = (payload: PtyDataPayload) => {
        terminal.write(payload.data);
      };

      const onResize = () => {
        fitAddon.fit();
        socket.emit('pty:resize', {
          cols: terminal.cols,
          rows: terminal.rows
        });
      };

      socket.on('pty:data', onPtyData);
      window.addEventListener('resize', onResize);

      return () => {
        socket.off('pty:data', onPtyData);
        window.removeEventListener('resize', onResize);
      };
    };

    let cleanup: (() => void) | undefined;
    bootstrap().then((teardown) => {
      cleanup = teardown;
    });

    return () => {
      disposed = true;
      if (cleanup) {
        cleanup();
      }
      terminalRef.current?.dispose();
      fitAddonRef.current = null;
      terminalRef.current = null;
    };
  }, [socket]);

  return <div ref={rootRef} className="h-full w-full bg-[#0d1117]" />;
}
