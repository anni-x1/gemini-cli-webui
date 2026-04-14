/**
 * @file InputBar.tsx
 * @description Bottom input bar for sending multiline input and controlling PTY session.
 * @module InputBar
 */

'use client';

import { KeyboardEvent, useEffect, useMemo, useState } from 'react';
import { useSocket } from '../context/SocketContext';

export default function InputBar() {
  const socket = useSocket();
  const [value, setValue] = useState('');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const onReady = () => setReady(true);
    const onExit = () => setReady(false);

    socket.on('pty:ready', onReady);
    socket.on('pty:exit', onExit);

    return () => {
      socket.off('pty:ready', onReady);
      socket.off('pty:exit', onExit);
    };
  }, [socket]);

  const overLimit = useMemo(() => value.length > 8000, [value.length]);

  const submit = () => {
    if (!ready || !value.trim()) {
      return;
    }

    socket.emit('pty:input', { data: `${value}\n` });
    setValue('');
  };

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      submit();
    }
  };

  return (
    <div className="border-t border-zinc-800 bg-zinc-950 p-3">
      <div className="mb-2 flex items-center justify-between">
        <span className={`text-xs ${overLimit ? 'text-yellow-400' : 'text-zinc-400'}`}>Chars: {value.length}</span>
        {!ready ? <span className="text-xs text-amber-300">● Connecting...</span> : null}
      </div>
      <textarea
        disabled={!ready}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        onKeyDown={onKeyDown}
        placeholder={ready ? 'Type prompt. Enter to send, Shift+Enter for newline.' : 'Waiting for PTY ready...'}
        className="h-28 w-full resize-none rounded border border-zinc-700 bg-zinc-900 p-2 text-sm text-zinc-100 outline-none focus:border-emerald-600 disabled:opacity-60"
      />
      <div className="mt-2 flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => {
            setReady(false);
            socket.emit('pty:kill', {});
            socket.emit('pty:spawn', {});
          }}
          className="rounded bg-red-700 px-3 py-1 text-xs font-medium text-white hover:bg-red-600"
        >
          Kill Session
        </button>
        <button
          type="button"
          disabled={!ready}
          onClick={submit}
          className="rounded bg-emerald-700 px-3 py-1 text-xs font-medium text-white hover:bg-emerald-600 disabled:opacity-50"
        >
          Send
        </button>
      </div>
    </div>
  );
}
