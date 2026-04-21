import type { HTMLAttributes, ReactNode } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from './cn.js';

const badgeVariants = cva(
  'inline-flex items-center gap-1.5 rounded-full border font-medium',
  {
    variants: {
      status: {
        ready: 'border-green-500/30 bg-green-500/10 text-green-300',
        building: 'border-yellow-500/30 bg-yellow-500/10 text-yellow-200',
        queued: 'border-blue-500/30 bg-blue-500/10 text-blue-200',
        failed: 'border-red-500/30 bg-red-500/10 text-red-200',
        draft: 'border-white/10 bg-white/5 text-white/50',
        publishing: 'border-purple-500/30 bg-purple-500/10 text-purple-200',
        cancelled: 'border-white/10 bg-white/5 text-white/40',
      },
      size: {
        sm: 'px-2 py-0.5 text-xs',
        md: 'px-2.5 py-1 text-sm',
      },
    },
    defaultVariants: { status: 'draft', size: 'md' },
  },
);

const dotClass: Record<NonNullable<VariantProps<typeof badgeVariants>['status']>, string> = {
  ready: 'bg-green-400',
  building: 'bg-yellow-400 animate-pulse',
  queued: 'bg-blue-400 animate-pulse',
  failed: 'bg-red-400',
  draft: 'bg-white/30',
  publishing: 'bg-purple-400',
  cancelled: 'bg-white/25',
};

const labelMap: Record<NonNullable<VariantProps<typeof badgeVariants>['status']>, string> = {
  ready: 'Ready',
  building: 'Building',
  queued: 'Queued',
  failed: 'Failed',
  draft: 'Draft',
  publishing: 'Publishing',
  cancelled: 'Cancelled',
};

export interface BadgeProps
  extends HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {
  status: NonNullable<VariantProps<typeof badgeVariants>['status']>;
  showLabel?: boolean;
  children?: ReactNode;
}

export function Badge({
  className,
  status,
  size,
  showLabel = true,
  children,
  ...props
}: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ status, size }), className)} {...props}>
      <span
        className={cn('h-2 w-2 shrink-0 rounded-full', dotClass[status])}
        aria-hidden="true"
      />
      {children ?? (showLabel ? <span>{labelMap[status]}</span> : null)}
    </span>
  );
}
