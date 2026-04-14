/**
 * @file ToolSidebar.tsx
 * @description Sidebar for tool toggles, active tool badges, and tool event history.
 * @module ToolSidebar
 */

'use client';

import { useEffect, useMemo, useState } from 'react';
import { useSocket } from '../context/SocketContext';
import { ToolActivePayload, ToolHistoryEntry } from '../types';

const KNOWN_TOOLS = [
  'Google Search',
  'Shell Execution',
  'File Read',
  'File Write',
  'Memory',
  'Code Execution'
];

export default function ToolSidebar() {
  const socket = useSocket();
  const [activeTools, setActiveTools] = useState<string[]>([]);
  const [toolHistory, setToolHistory] = useState<ToolHistoryEntry[]>([]);
  const [toolEnabled, setToolEnabled] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(KNOWN_TOOLS.map((name) => [name, true]))
  );

  useEffect(() => {
    const onToolActive = (payload: ToolActivePayload) => {
      setToolHistory((prev) => [{ ...payload, ts: Date.now() }, ...prev].slice(0, 200));

      if (payload.status === 'start') {
        setActiveTools((prev) => (prev.includes(payload.name) ? prev : [...prev, payload.name]));
      } else {
        setActiveTools((prev) => prev.filter((name) => name !== payload.name));
      }
    };

    socket.on('tool:active', onToolActive);

    return () => {
      socket.off('tool:active', onToolActive);
    };
  }, [socket]);

  const activeRendered = useMemo(() => activeTools.slice(0, 12), [activeTools]);

  return (
    <aside className="flex h-full flex-col border-r border-zinc-800 bg-zinc-950 p-3 text-zinc-100">
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-zinc-400">Tools</h2>

      <div className="space-y-2">
        {KNOWN_TOOLS.map((tool) => (
          <div key={tool} className="flex items-center justify-between rounded border border-zinc-800 px-2 py-2">
            <span className="text-sm">{tool}</span>
            <button
              type="button"
              onClick={() => setToolEnabled((prev) => ({ ...prev, [tool]: !prev[tool] }))}
              className={`h-5 w-10 rounded-full p-0.5 transition ${toolEnabled[tool] ? 'bg-emerald-600' : 'bg-zinc-700'}`}
            >
              <span
                className={`block h-4 w-4 rounded-full bg-white transition ${toolEnabled[tool] ? 'translate-x-5' : 'translate-x-0'}`}
              />
            </button>
          </div>
        ))}
      </div>

      <div className="mt-4">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-zinc-400">Active Now</h3>
        <div className="mt-2 flex min-h-10 flex-wrap gap-2">
          {activeRendered.length > 0 ? (
            activeRendered.map((name) => (
              <span key={name} className="animate-pulse rounded-full bg-emerald-900 px-2 py-1 text-xs text-emerald-300">
                {name}
              </span>
            ))
          ) : (
            <span className="text-xs text-zinc-500">No active tools</span>
          )}
        </div>
      </div>

      <div className="mt-4 flex min-h-0 flex-1 flex-col">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-zinc-400">Tool History</h3>
        <div className="mt-2 flex-1 overflow-y-auto rounded border border-zinc-800 p-2">
          <ul className="space-y-2">
            {toolHistory.map((entry, index) => (
              <li key={`${entry.name}-${entry.ts}-${index}`} className="text-xs text-zinc-300">
                <span className="font-medium text-zinc-100">{entry.name}</span> · {entry.status}
                <span className="ml-1 text-zinc-500">({new Date(entry.ts).toLocaleTimeString()})</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </aside>
  );
}
