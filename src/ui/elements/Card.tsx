import React, { ElementType, ComponentPropsWithoutRef } from 'react';

type CardOwnProps<E extends ElementType> = {
  as?: E;              // element to render: div (default), a, button, li…
  muted?: boolean;     // tinted surface, for nested or secondary cards
  compact?: boolean;   // tight padding, for list rows
  interactive?: boolean;
  selected?: boolean;  // with interactive: the chosen row
};

type Props<E extends ElementType> = CardOwnProps<E> & Omit<ComponentPropsWithoutRef<E>, keyof CardOwnProps<E>>;

/** Card surface (cards.css). Family classes passed in className add the inner layout. */
export function Card<E extends ElementType = 'div'>({ as, muted, compact, interactive, selected, className, ...rest }: Props<E>) {
  const El: ElementType = as ?? 'div';
  const cls = ['card', muted && 'card--muted', compact && 'card--compact', interactive && 'card--interactive',
    selected && 'is-selected', className].filter(Boolean).join(' ');
  return <El className={cls} {...rest} />;
}

export default Card;
