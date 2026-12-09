import React, { FC, HTMLAttributes } from 'react';

/** Badge tones: map to the theme's status and category colours (badges.css). */
export type BadgeTone = 'neutral' | 'brand' | 'info' | 'success' | 'warning' | 'danger' | 'violet' | 'teal';

export type BadgeStyle = {
  tone?: BadgeTone;
  solid?: boolean;   // filled with the tone colour, white text
  square?: boolean;  // small corners, for short codes (MISS, can)
  caps?: boolean;    // uppercase
  count?: boolean;   // numeric counter
};

/** The class list for a badge, for elements that render their own tag (e.g. a tooltip span). */
export const badgeClass = ({ tone = 'neutral', solid, square, caps, count }: BadgeStyle = {}, extra?: string) =>
  ['pv-badge', `pv-badge--${tone}`, solid && 'pv-badge--solid', square && 'pv-badge--square',
    caps && 'pv-badge--caps', count && 'pv-badge--count', extra].filter(Boolean).join(' ');

type Props = BadgeStyle & HTMLAttributes<HTMLSpanElement>;

/** Small label or counter. */
export const Badge: FC<Props> = ({ tone, solid, square, caps, count, className, children, ...rest }) =>
  <span className={badgeClass({ tone, solid, square, caps, count }, className)} {...rest}>{children}</span>;

export default Badge;
