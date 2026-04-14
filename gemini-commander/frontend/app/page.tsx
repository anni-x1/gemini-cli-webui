/**
 * @file page.tsx
 * @description Main 3-panel command center layout with shared socket provider.
 * @module homePage
 */

'use client';

import ContextSidebar from '../components/ContextSidebar';
import ErrorBoundary from '../components/ErrorBoundary';
import InputBar from '../components/InputBar';
import TerminalPanel from '../components/TerminalPanel';
import ToolSidebar from '../components/ToolSidebar';
import { SocketProvider } from '../context/SocketContext';

export default function HomePage() {
  return (
    <SocketProvider>
      <main className="grid h-screen grid-cols-[280px_1fr_300px] overflow-hidden bg-zinc-900 text-zinc-100">
        <ToolSidebar />
        <section className="flex min-w-0 flex-col">
          <div className="min-h-0 flex-1">
            <ErrorBoundary>
              <TerminalPanel />
            </ErrorBoundary>
          </div>
          <InputBar />
        </section>
        <ContextSidebar />
      </main>
    </SocketProvider>
  );
}
