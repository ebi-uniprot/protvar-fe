import React, { ButtonHTMLAttributes, FC } from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost';

export type ButtonStyle = {
  variant?: ButtonVariant;  // default secondary
  size?: 'sm' | 'md';
  icon?: boolean;           // square, icon only (give it a title / aria-label)
  danger?: boolean;         // destructive: red on hover
};

/** The class list for a button look, for links and other elements styled as buttons. */
export const buttonClass = ({ variant = 'secondary', size = 'md', icon, danger }: ButtonStyle = {}, extra?: string) =>
  ['btn', `btn-${variant}`, size === 'sm' && 'btn-sm', icon && 'btn-icon', danger && 'btn-danger', extra]
    .filter(Boolean).join(' ');

type Props = ButtonStyle & ButtonHTMLAttributes<HTMLButtonElement> & {
  pressed?: boolean;   // toggle state, shown highlighted and announced as pressed
  loading?: boolean;   // disabled, label replaced while busy
};

export const Button: FC<Props> = ({ variant, size, icon, danger, pressed, loading, className, type = 'button',
                                    disabled, children, ...rest }) =>
  <button type={type} className={buttonClass({ variant, size, icon, danger }, className)}
          aria-pressed={pressed} disabled={disabled || loading} {...rest}>
    {loading ? 'Loading…' : children}
  </button>;

export default Button;
