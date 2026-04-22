import { NextRequest } from 'next/server';
import { validateSession } from '@depot/auth';

export async function getSessionFromRequest(req: NextRequest) {
  const token =
    req.cookies.get('depot_session')?.value ??
    req.headers.get('Authorization')?.replace('Bearer ', '');
  if (!token) return null;
  return validateSession(token);
}
