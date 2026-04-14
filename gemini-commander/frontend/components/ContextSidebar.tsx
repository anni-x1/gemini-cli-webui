/**
 * @file ContextSidebar.tsx
 * @description Sidebar for file injection and checkpoint timeline controls.
 * @module ContextSidebar
 */

'use client';

import { useEffect, useMemo, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { useSocket } from '../context/SocketContext';
import { CheckpointEntry, CheckpointSavedPayload } from '../types';

function relativeTime(timestamp: number): string {
  const seconds = Math.max(1, Math.floor((Date.now() - timestamp) / 1000));
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export default function ContextSidebar() {
  const socket = useSocket();
  const [checkpoints, setCheckpoints] = useState<CheckpointEntry[]>([]);
  const [checkpointTag, setCheckpointTag] = useState('');
  const [uploadStatus, setUploadStatus] = useState('Drop files here to inject path context.');

  useEffect(() => {
    const onCheckpointSaved = (payload: CheckpointSavedPayload) => {
      setCheckpoints((prev) => [payload, ...prev]);
    };

    socket.on('checkpoint:saved', onCheckpointSaved);

    return () => {
      socket.off('checkpoint:saved', onCheckpointSaved);
    };
  }, [socket]);

  const onDrop = async (files: File[]) => {
    if (files.length === 0) {
      return;
    }

    const data = new FormData();
    data.append('file', files[0]);

    try {
      setUploadStatus('Uploading...');
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: data
      });

      if (!response.ok) {
        throw new Error('Upload failed');
      }

      const payload = (await response.json()) as { path: string };
      socket.emit('file:inject', { path: payload.path });
      setUploadStatus(`Injected: ${payload.path}`);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown upload error';
      setUploadStatus(`Upload failed: ${message}`);
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop });

  const timelineItems = useMemo(() => checkpoints.slice(0, 100), [checkpoints]);

  return (
    <aside className="flex h-full flex-col border-l border-zinc-800 bg-zinc-950 p-3 text-zinc-100">
      <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-400">Context</h2>

      <div
        {...getRootProps()}
        className={`mt-3 cursor-pointer rounded border border-dashed p-3 text-xs ${isDragActive ? 'border-emerald-500 bg-emerald-950/30' : 'border-zinc-700'}`}
      >
        <input {...getInputProps()} />
        <p>{isDragActive ? 'Drop now...' : 'Drop or click to upload files.'}</p>
        <p className="mt-1 text-zinc-500">{uploadStatus}</p>
      </div>

      <div className="mt-4 rounded border border-zinc-800 p-2">
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-zinc-400">Save Checkpoint</h3>
        <div className="flex gap-2">
          <input
            value={checkpointTag}
            onChange={(event) => setCheckpointTag(event.target.value)}
            placeholder="checkpoint-tag"
            className="w-full rounded border border-zinc-700 bg-zinc-900 px-2 py-1 text-xs"
          />
          <button
            type="button"
            onClick={() => {
              const tag = checkpointTag.trim();
              if (!tag) return;
              socket.emit('pty:input', { data: `/chat save ${tag}\n` });
              setCheckpointTag('');
            }}
            className="rounded bg-emerald-700 px-2 py-1 text-xs hover:bg-emerald-600"
          >
            Save
          </button>
        </div>
      </div>

      <div className="mt-4 flex min-h-0 flex-1 flex-col">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-zinc-400">Checkpoint Timeline</h3>
        <div className="mt-2 flex-1 overflow-y-auto rounded border border-zinc-800 p-3">
          <ul className="relative border-l border-zinc-700 pl-3">
            {timelineItems.map((checkpoint) => (
              <li key={`${checkpoint.tag}-${checkpoint.timestamp}`} className="mb-4">
                <span className="absolute -left-[5px] mt-1 h-2 w-2 rounded-full bg-emerald-500" />
                <button
                  type="button"
                  onClick={() => socket.emit('checkpoint:load', { tag: checkpoint.tag })}
                  className="text-left text-xs text-emerald-300 hover:text-emerald-200"
                >
                  {checkpoint.tag}
                </button>
                <p className="text-[11px] text-zinc-500">{relativeTime(checkpoint.timestamp)}</p>
              </li>
            ))}
            {timelineItems.length === 0 ? <li className="text-xs text-zinc-500">No checkpoints yet.</li> : null}
          </ul>
        </div>
      </div>
    </aside>
  );
}
