'use client';

import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react';

import { cn } from '@/lib/utils';

type SharedProps = { children: ReactNode; className?: string };
type ShinyLinkProps = SharedProps & AnchorHTMLAttributes<HTMLAnchorElement> & { href: string };
type ShinyNativeButtonProps = SharedProps & ButtonHTMLAttributes<HTMLButtonElement> & { href?: never };
type ShinyButtonProps = ShinyLinkProps | ShinyNativeButtonProps;

function ShinyButton(props: ShinyButtonProps) {
  const { children, className } = props;
  const content = <span className="shiny-cta__content">{children}</span>;

  if (typeof props.href === 'string') {
    const { children: _children, className: _className, ...linkProps } = props;
    return <a {...linkProps} className={cn('shiny-cta', className)}>{content}</a>;
  }

  const { children: _children, className: _className, ...buttonProps } = props as ShinyNativeButtonProps;
  return <button {...buttonProps} className={cn('shiny-cta', className)}>{content}</button>;
}

export { ShinyButton };
