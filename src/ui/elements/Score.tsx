import React, { CSSProperties, ReactNode } from 'react';
import Tool from './Tooltip';
import { readableText } from '../../utills/readableText';

type PillProps = {
  value: ReactNode;    // the formatted score
  color: string;       // band colour (any CSS colour)
  tip?: string;
  href?: string;       // optional link to the score's source
};

/** A score as a coloured pill; the text colour is picked for contrast with the band colour. */
export function ScorePill({ value, color, tip, href }: PillProps) {
  const style = { '--score-bg': color, '--score-fg': readableText(color) } as CSSProperties;
  return (
    <Tool className="score-pill" style={style} tip={tip}>
      {href ? <a href={href} target="_blank" rel="noopener noreferrer">{value}</a> : value}
    </Tool>
  );
}

/** A small dot in a band colour, beside a score in the predictions list and legends. */
export function ScoreDot({ color, title }: { color?: string; title?: string }) {
  return <span className="score-dot" style={{ '--score-bg': color } as CSSProperties}
               title={title} aria-hidden={title ? undefined : true} />;
}
