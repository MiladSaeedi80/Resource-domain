'use client';

import type { AnchorHTMLAttributes, ButtonHTMLAttributes } from 'react';
import { ArrowRight } from 'lucide-react';

import { cn } from '@/lib/utils';

type SharedProps = {
  text: string;
  className?: string;
};

type FlowLinkProps = SharedProps &
  AnchorHTMLAttributes<HTMLAnchorElement> & {
    href: string;
  };

type FlowNativeButtonProps = SharedProps &
  ButtonHTMLAttributes<HTMLButtonElement> & {
    href?: never;
  };

type FlowButtonProps = FlowLinkProps | FlowNativeButtonProps;

const flowButtonClass =
  'flow-button group relative inline-flex items-center justify-center gap-1 overflow-hidden rounded-full border-[1.5px] border-[#333333]/40 bg-transparent px-6 py-3 text-sm font-semibold text-[#111111] transition-all duration-[600ms] ease-[cubic-bezier(0.23,1,0.32,1)] hover:rounded-xl hover:border-transparent hover:text-white active:scale-[0.97]';

function FlowButton(props: FlowButtonProps) {
  const content = (text: string) => <>
    <ArrowRight aria-hidden="true" className="absolute left-[-25%] z-[2] size-4 stroke-current transition-all duration-[800ms] ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:left-4" />
    <span className="relative z-[1] -translate-x-3 transition-transform duration-[800ms] ease-out group-hover:translate-x-3">{text}</span>
    <span aria-hidden="true" className="absolute -inset-x-12 -inset-y-20 z-0 origin-center scale-0 rounded-full bg-[#0D90F1] transition-transform duration-[800ms] ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:scale-100" />
    <ArrowRight aria-hidden="true" className="absolute right-4 z-[2] size-4 stroke-current transition-all duration-[800ms] ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:right-[-25%]" />
  </>;

  if (typeof props.href === 'string') {
    const { text, className, ...linkProps } = props;
    return <a {...linkProps} className={cn(flowButtonClass, className)}>{content(text)}</a>;
  }

  const { text, className, ...buttonProps } = props as FlowNativeButtonProps;
  return <button {...buttonProps} className={cn(flowButtonClass, className)}>{content(text)}</button>;
}

export { FlowButton };
