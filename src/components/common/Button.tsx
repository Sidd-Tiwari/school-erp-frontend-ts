import type { ButtonHTMLAttributes, PropsWithChildren } from 'react';

type Props = PropsWithChildren<ButtonHTMLAttributes<HTMLButtonElement>> & {
  loading?: boolean;
  fullWidth?: boolean;
  variant?: 'primary' | 'secondary' | 'danger';
};

export function Button({ children, loading, fullWidth, variant = 'primary', className = '', ...props }: Props) {
  return (
    <button
      className={`btn ${variant} ${fullWidth ? 'full-width' : ''} ${className}`.trim()}
      disabled={loading || props.disabled}
      {...props}
    >
      {loading ? 'Please wait...' : children}
    </button>
  );
}
