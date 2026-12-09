import React, { ReactNode } from 'react';
import Tool from './Tooltip';

export type SegmentedOption<T extends string> = {
  id: T;
  label: ReactNode;
  title?: string;  // native tooltip
  tip?: string;    // styled tooltip (Tooltip.tsx), for longer help
};

type Props<T extends string> = {
  options: SegmentedOption<T>[];
  value: T | undefined;          // undefined: none selected (e.g. a custom column set)
  onChange: (id: T) => void;
  label: string;                 // accessible name of the group
  className?: string;
};

/** A row of mutually exclusive options (Table | Chart, Rows | Cards); the chosen one is shown pressed. */
export function Segmented<T extends string>({ options, value, onChange, label, className }: Props<T>) {
  return (
    <div className={className ? `segmented ${className}` : 'segmented'} role="group" aria-label={label}>
      {options.map(o => {
        const props = {
          type: 'button' as const,
          'aria-pressed': o.id === value,
          title: o.title,
          onClick: () => onChange(o.id),
        };
        return o.tip
          ? <Tool key={o.id} el="button" tip={o.tip} {...props}>{o.label}</Tool>
          : <button key={o.id} {...props}>{o.label}</button>;
      })}
    </div>
  );
}

export default Segmented;
