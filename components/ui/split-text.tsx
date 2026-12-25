'use client';

import { useEffect, useRef, useState } from 'react';

type SplitTextProps = {
  text: string;
  className?: string;
  id?: string;
  delay?: number;
  tag?: 'h1' | 'h2' | 'h3' | 'p' | 'span';
};

function SplitText({ text, className, id, delay = 34, tag: Tag = 'span' }: SplitTextProps) {
  const ref = useRef<HTMLElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setIsVisible(true);
        observer.disconnect();
      }
    }, { threshold: 0.2 });

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return <Tag ref={ref as never} id={id} className={`${className ?? ''} split-text`} aria-label={text} data-visible={isVisible}>
    {Array.from(text).map((character, index) => <span aria-hidden="true" className="split-text__char" style={{ animationDelay: `${index * delay}ms` }} key={`${character}-${index}`}>{character === ' ' ? '\u00a0' : character}</span>)}
  </Tag>;
}

export { SplitText };
