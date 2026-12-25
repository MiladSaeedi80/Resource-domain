'use client';

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '@/lib/utils';

const tabsVariants = cva('relative inline-flex items-center rounded-xl p-1 transition-colors', {
  variants: { variant: { default: 'bg-transparent', ghost: 'bg-transparent' }, size: { default: 'h-12', lg: 'h-14' } },
  defaultVariants: { variant: 'default', size: 'default' },
});

export interface TabItem { id: string; label: string; icon?: React.ReactNode; count?: number }
export interface ResourceTabsProps extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof tabsVariants> {
  items: TabItem[]; value: string; onValueChange: (value: string) => void; indicatorColor?: string;
}

export const ResourceTabs = React.forwardRef<HTMLDivElement, ResourceTabsProps>(function ResourceTabs(
  { className, variant, size, items, value, onValueChange, indicatorColor = '#0D90F1', ...props }, ref,
) {
  const listRef = React.useRef<HTMLDivElement>(null);
  const tabRefs = React.useRef<(HTMLButtonElement | null)[]>([]);
  const [indicator, setIndicator] = React.useState({ left: 0, width: 0 });
  const updateIndicator = React.useCallback(() => {
    const index = items.findIndex(item => item.id === value);
    const tab = tabRefs.current[index]; const list = listRef.current;
    if (!tab || !list) return;
    const tabBox = tab.getBoundingClientRect(); const listBox = list.getBoundingClientRect();
    setIndicator({ left: tabBox.left - listBox.left, width: tabBox.width });
  }, [items, value]);
  React.useLayoutEffect(() => { updateIndicator(); const observer = new ResizeObserver(updateIndicator); if (listRef.current) observer.observe(listRef.current); return () => observer.disconnect(); }, [updateIndicator]);
  return <div ref={ref} className={cn(tabsVariants({ variant, size }), className)} {...props}>
    <div ref={listRef} className="resource-tabs-list" role="tablist">
      <span className="resource-tabs-indicator" aria-hidden="true" style={{ left: indicator.left, width: indicator.width, backgroundColor: indicatorColor }} />
      {items.map((item, index) => <button key={item.id} ref={node => { tabRefs.current[index] = node; }} type="button" role="tab" aria-selected={value === item.id} className="resource-tabs-trigger" onClick={() => onValueChange(item.id)}>
        {item.icon && <span className="resource-tabs-icon">{item.icon}</span>}<span>{item.label}</span>{typeof item.count === 'number' && <span className="resource-tabs-count">{item.count}</span>}
      </button>)}
    </div>
  </div>;
});
