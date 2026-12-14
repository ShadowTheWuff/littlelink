import { SignJWT, jwtVerify } from 'jose';

const NAME = '__Host-botid-verification';
const ISSUER = 'littlelink';
const AUDIENCE = 'littlelink-botid';
const TTL = 300;

function key() {
  const secret = process.env.BOTID_COOKIE_SECRET;
  if (!/^[0-9a-f]{64}$/i.test(secret || '')) {
    throw new Error('BOTID_COOKIE_SECRET must be 32 random bytes in hex');
  }
  return Buffer.from(secret, 'hex');
}

export async function hasVerificationCookie(request) {
  const secret = key();
  const token = (request.headers.get('cookie') || '')
    .split(';').map(part => part.trim())
    .find(part => part.startsWith(`${NAME}=`))?.slice(NAME.length + 1);
  if (!token || token.length > 4096) return false;
  try {
    const { payload } = await jwtVerify(token, secret, {
      algorithms: ['HS256'], issuer: ISSUER, audience: AUDIENCE,
      requiredClaims: ['iat', 'exp'], maxTokenAge: '5m',
    });
    return payload.purpose === 'browser-verification';
  } catch {
    return false;
  }
}

export async function createVerificationCookie() {
  const token = await new SignJWT({ purpose: 'browser-verification' })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuer(ISSUER).setAudience(AUDIENCE)
    .setIssuedAt().setExpirationTime('5m').sign(key());
  return `${NAME}=${token}; Path=/; Max-Age=${TTL}; Secure; HttpOnly; SameSite=Strict`;
}
