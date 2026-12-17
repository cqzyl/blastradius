import Resolver from '@forge/resolver';
import handlers from '../index';

const resolver = new Resolver();

/**
 * Bridges the UI Kit panel's invoke('analyzePanel') to the same analyze
 * handler used by Rovo agent / skill / MCP — four faces, one engine.
 */
resolver.define('analyzePanel', async (req) => {
  const payload = req && req.payload ? req.payload : {};
  return handlers.analyzeBlastRadius(payload);
});

export const handler = resolver.getDefinitions();
