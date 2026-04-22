import type { DeploymentStatus } from '@depot/shared';
import { Badge } from './badge.js';

const map: Record<
  DeploymentStatus,
  'ready' | 'building' | 'queued' | 'failed' | 'draft' | 'publishing' | 'cancelled'
> = {
  ready: 'ready',
  building: 'building',
  queued: 'queued',
  failed: 'failed',
  draft: 'draft',
  publishing: 'publishing',
  cancelled: 'cancelled',
};

export interface DeploymentStatusBadgeProps {
  status: DeploymentStatus;
  className?: string;
}

export function DeploymentStatusBadge({ status, className }: DeploymentStatusBadgeProps) {
  return <Badge status={map[status]} className={className} />;
}
