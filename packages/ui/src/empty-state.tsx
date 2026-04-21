import type { ReactNode } from 'react';
import { cn } from './cn.js';

export interface EmptyStateProps {
  icon?: ReactNode | string;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-xl border border-white/10 bg-white/[0.02] px-8 py-16 text-center',
        className,
      )}
    >
      {icon ? (
        <div className="mb-4 text-4xl text-white/30" aria-hidden="true">
          {typeof icon === 'string' ? <span>{icon}</span> : icon}
        </div>
      ) : null}
      <h3 className="text-lg font-semibold text-white">{title}</h3>
      {description ? <p className="mt-2 max-w-sm text-sm text-white/45">{description}</p> : null}
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  );
}
