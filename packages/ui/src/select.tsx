import { forwardRef, type ReactNode, type SelectHTMLAttributes } from 'react';
import { cn } from './cn.js';

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps
  extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'children'> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  options: SelectOption[];
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, label, error, helperText, leftIcon, rightIcon, id, options, ...props }, ref) => {
    const selectId = id ?? props.name;
    return (
      <div className="w-full space-y-1.5">
        {label ? (
          <label htmlFor={selectId} className="text-sm text-white/70">
            {label}
          </label>
        ) : null}
        <div className="relative">
          {leftIcon ? (
            <span className="pointer-events-none absolute left-3 top-1/2 z-10 -translate-y-1/2 text-white/40">
              {leftIcon}
            </span>
          ) : null}
          <select
            ref={ref}
            id={selectId}
            className={cn(
              'input w-full appearance-none rounded-lg bg-[#1e1e28]',
              leftIcon && 'pl-10',
              rightIcon && 'pr-10',
              error && 'border-red-500/50',
              className,
            )}
            aria-invalid={error ? true : undefined}
            {...props}
          >
            {options.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          {rightIcon ? (
            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-white/40">
              {rightIcon}
            </span>
          ) : null}
        </div>
        {error ? (
          <p className="text-xs text-red-400" role="alert">
            {error}
          </p>
        ) : helperText ? (
          <p className="text-xs text-white/40">{helperText}</p>
        ) : null}
      </div>
    );
  },
);
Select.displayName = 'Select';
