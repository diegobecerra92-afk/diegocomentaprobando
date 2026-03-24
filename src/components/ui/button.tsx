import type { ButtonHTMLAttributes } from 'react';
import { cn } from '../../lib/utils';

type Variant = 'default' | 'hero' | 'heroSecondary';
type Size = 'default' | 'sm';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

const variantClasses: Record<Variant, string> = {
  default: 'btn-default',
  hero: 'btn-hero',
  heroSecondary: 'btn-hero-secondary'
};

const sizeClasses: Record<Size, string> = {
  default: 'btn-size-default',
  sm: 'btn-size-sm'
};

export function Button({ className, variant = 'default', size = 'default', ...props }: ButtonProps) {
  return <button className={cn('btn-base', variantClasses[variant], sizeClasses[size], className)} {...props} />;
}
