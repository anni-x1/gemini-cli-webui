/**
 * @file streamParser.js
 * @description Parses PTY text chunks into structured events for tools, checkpoints, and prompts.
 * @module streamParser
 */

/**
 * @typedef {{ type: 'tool:active', name: string, status: 'start' | 'end' } | { type: 'checkpoint:saved', tag: string, timestamp: number } | { type: 'confirm:prompt', text: string }} ParsedEvent
 */

/**
 * @param {string} rawText
 * @returns {ParsedEvent[]}
 */
function parseChunk(rawText) {
  const events = [];
  const lines = rawText.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);

  for (const line of lines) {
    // TODO: verify pattern against gemini-cli source
    const toolStartMatch = line.match(/(?:╭─\s*Tool:\s*|Running tool:\s*|^\[)([A-Za-z0-9_.-]+)(?:\]|$)/i);
    if (toolStartMatch) {
      events.push({
        type: 'tool:active',
        name: toolStartMatch[1],
        status: 'start'
      });
      continue;
    }

    // TODO: verify pattern against gemini-cli source
    const toolEndMatch = line.match(/(?:Tool\s+finished:?\s*|Completed tool:?\s*|╰─\s*Tool\s+done:?\s*)([A-Za-z0-9_.-]+)?/i);
    if (toolEndMatch) {
      events.push({
        type: 'tool:active',
        name: toolEndMatch[1] || 'unknown',
        status: 'end'
      });
      continue;
    }

    // TODO: verify pattern against gemini-cli source
    const checkpointMatch = line.match(/(?:checkpoint|chat)\s+(?:saved|save(?:d)?)(?:\s+as|\s+tag)?\s*[:"'` ]+([A-Za-z0-9_.-]+)/i);
    if (checkpointMatch) {
      events.push({
        type: 'checkpoint:saved',
        tag: checkpointMatch[1],
        timestamp: Date.now()
      });
      continue;
    }

    // TODO: verify pattern against gemini-cli source
    const confirmPromptMatch = line.match(/\[[Yy]\/n\]|\[[Yy]\/N\]|\[y\/N\]/);
    if (confirmPromptMatch) {
      events.push({
        type: 'confirm:prompt',
        text: line
      });
    }
  }

  return events;
}

module.exports = {
  parseChunk
};
