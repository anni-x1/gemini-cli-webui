/**
 * @file types.ts
 * @description Shared typed contracts for Socket.IO events and UI state.
 * @module types
 */

export interface PtyDataPayload {
  data: string;
}

export interface PtyExitPayload {
  code: number;
  signal: string;
}

export interface ToolActivePayload {
  name: string;
  status: 'start' | 'end';
}

export interface CheckpointSavedPayload {
  tag: string;
  timestamp: number;
}

export interface PtySpawnPayload {
  model?: string;
  yolo?: boolean;
  cols?: number;
  rows?: number;
}

export interface PtyResizePayload {
  cols: number;
  rows: number;
}

export interface PtyInputPayload {
  data: string;
}

export interface CheckpointLoadPayload {
  tag: string;
}

export interface FileInjectPayload {
  path: string;
}

export interface ToolHistoryEntry {
  name: string;
  status: 'start' | 'end';
  ts: number;
}

export interface CheckpointEntry {
  tag: string;
  timestamp: number;
}
