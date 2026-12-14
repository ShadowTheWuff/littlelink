import { checkBotId } from 'botid/server';
import { hasVerificationCookie, createVerificationCookie } from '../lib/botid-cookie.js';

const headers = { 'Cache-Control': 'private, no-store', 'Vercel-CDN-Cache-Control': 'no-store' };

function reply(body, status, extra = {}) {
  return Response.json(body, { status, headers: { ...headers, ...extra } });
}

// Read-only endpoint for checking a previously issued cookie.
export async function GET(request) {
  try {
    const verified = await hasVerificationCookie(request);
    return reply({ verified }, verified ? 200 : 401);
  } catch {
    return reply({ verified: false, error: 'Verification unavailable' }, 503);
  }
}

export async function POST(request) {
  if (request.headers.get('origin') !== new URL(request.url).origin) {
    return reply({ verified: false, error: 'Forbidden' }, 403);
  }
  try {
    if (await hasVerificationCookie(request)) {
      return reply({ verified: true, reused: true }, 200);
    }
    const result = await checkBotId({ advancedOptions: { checkLevel: 'basic' } });
    if (result.isHuman !== true || result.isBot || result.isVerifiedBot || result.bypassed !== false) {
      return reply({ verified: false, error: 'Verification failed' }, 403);
    }
    return reply({ verified: true, reused: false }, 200, {
      'Set-Cookie': await createVerificationCookie(),
    });
  } catch {
    return reply({ verified: false, error: 'Verification unavailable' }, 503);
  }
}
