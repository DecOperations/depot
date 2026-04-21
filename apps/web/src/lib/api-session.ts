import { NextRequest } from 'next/server';
import { validateSession } from '@xops/auth';

export async function getSessionFromRequest(req: NextRequest) {
  const token =
    req.cookies.get('xops_session')?.value ??
    req.headers.get('Authorization')?.replace('Bearer ', '');
  if (!token) return null;
  return validateSession(token);
}
