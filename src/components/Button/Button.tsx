import { FC, ButtonHTMLAttributes, ReactNode, memo } from 'react';
import styles from './Button.module.css';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  readonly variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'success';
  readonly size?: 'sm' | 'md' | 'lg';
  readonly icon?: ReactNode;
  readonly isActive?: boolean;
  readonly isIconOnly?: boolean;
}

export const Button: FC<ButtonProps> = memo(({
  children,
  variant = 'secondary',
  size = 'md',
  icon,
  isActive = false,
  isIconOnly = false,
  className = '',
  type = 'button',
  ...props
}) => {
  const classNames = [
    styles.button,
    styles[variant],
    styles[size],
    isActive ? styles.active : '',
    isIconOnly ? styles.iconOnly : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button type={type} className={classNames} {...props}>
      {icon && <span aria-hidden="true">{icon}</span>}
      {children && <span>{children}</span>}
    </button>
  );
});

Button.displayName = 'Button';
