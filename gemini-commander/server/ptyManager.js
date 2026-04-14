/**
 * @file ptyManager.js
 * @description PTY lifecycle manager for spawning and controlling Gemini CLI sessions.
 * @module ptyManager
 */

const { EventEmitter } = require('events');
const pty = require('node-pty');

class PtyManager extends EventEmitter {
  constructor() {
    super();
    this.ptyProcess = null;
    this.lastSpawn = null;
  }

  resolveGeminiBin() {
    const configured = process.env.GEMINI_BIN || 'gemini';
    return configured;
  }

  spawn(options) {
    const { model, yolo, cols, rows } = options;

    if (this.ptyProcess) {
      this.kill();
    }

    const bin = this.resolveGeminiBin();
    const args = [];

    if (model) {
      args.push('-m', model);
    }

    if (yolo) {
      args.push('--yolo');
    }

    this.lastSpawn = { bin, args: [...args] };

    this.ptyProcess = pty.spawn(bin, args, {
      name: 'xterm-256color',
      cols,
      rows,
      cwd: process.env.HOME,
      env: process.env
    });

    this.ptyProcess.onData((data) => {
      this.emit('data', data);
    });

    this.ptyProcess.onExit(({ exitCode, signal }) => {
      this.emit('exit', { code: exitCode, signal: String(signal ?? '') });
      this.ptyProcess = null;
    });

    return { bin, args, pid: this.ptyProcess.pid };
  }

  write(data) {
    if (!this.ptyProcess) {
      throw new Error('PTY is not running');
    }

    this.ptyProcess.write(data);
  }

  resize(cols, rows) {
    if (!this.ptyProcess) {
      return;
    }

    this.ptyProcess.resize(cols, rows);
  }

  kill() {
    if (!this.ptyProcess) {
      return;
    }

    this.ptyProcess.kill();
    this.ptyProcess = null;
  }
}

module.exports = {
  PtyManager
};
