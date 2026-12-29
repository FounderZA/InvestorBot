import type { APIRoute } from 'astro';
import { createMcpHandler } from '@modelcontextprotocol/server';
import { createHappyCoMcpServer } from '../../server/happyco-mcp';

export const prerender = false;

const WINDOW_MS = 60_000;
const MAX_REQUESTS = 60;

type Window = { count: number; resetAt: number };
const windows = new Map<string, Window>();

function clientKey(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0]?.trim() || 'unknown';
  return request.headers.get('x-real-ip')?.trim() || 'local';
}

function checkRateLimit(key: string, now = Date.now()): { allowed: boolean; retryAfterSeconds: number } {
  const existing = windows.get(key);
  const entry = !existing || existing.resetAt <= now ? { count: 0, resetAt: now + WINDOW_MS } : existing;
  entry.count += 1;
  windows.set(key, entry);
  if (windows.size > 5000) {
    for (const [mapKey, value] of windows) {
      if (value.resetAt <= now) windows.delete(mapKey);
    }
  }
  if (entry.count > MAX_REQUESTS) {
    return { allowed: false, retryAfterSeconds: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)) };
  }
  return { allowed: true, retryAfterSeconds: 0 };
}

const configuredSiteUrl = (import.meta.env.PUBLIC_SITE_URL || '').replace(/\/+$/, '');

function isLocalOrigin(origin: string): boolean {
  try {
    const host = new URL(origin).hostname;
    return host === 'localhost' || host === '127.0.0.1' || host === '0.0.0.0' || host === '[::1]';
  } catch {
    return false;
  }
}

function originFor(request: Request): string {
  if (configuredSiteUrl && !isLocalOrigin(configuredSiteUrl)) return configuredSiteUrl;
  try {
    const url = new URL(request.url);
    const forwardedHost = request.headers.get('x-forwarded-host')?.split(',')[0]?.trim();
    const forwardedProto = request.headers.get('x-forwarded-proto')?.split(',')[0]?.trim();
    const host = forwardedHost || request.headers.get('host')?.trim() || url.host;
    const proto = forwardedProto || url.protocol.replace(':', '');
    if (host) return `${proto}://${host}`;
    if (url.origin && url.origin !== 'null') return url.origin;
  } catch {
    // fall through to the configured origin
  }
  return configuredSiteUrl || 'http://localhost:4321';
}

const handler = createMcpHandler((context) => {
  const origin = context.requestInfo ? originFor(context.requestInfo) : configuredSiteUrl || 'http://localhost:4321';
  return createHappyCoMcpServer(origin);
});

function rateLimitResponse(retryAfterSeconds: number): Response {
  return new Response(
    JSON.stringify({
      jsonrpc: '2.0',
      id: null,
      error: { code: -32000, message: 'Rate limit exceeded. Try again shortly.' },
    }),
    {
      status: 429,
      headers: {
        'content-type': 'application/json; charset=utf-8',
        'retry-after': String(retryAfterSeconds),
      },
    },
  );
}

export const ALL: APIRoute = ({ request }) => {
  const { allowed, retryAfterSeconds } = checkRateLimit(clientKey(request));
  if (!allowed) return rateLimitResponse(retryAfterSeconds);
  return handler.fetch(request);
};
