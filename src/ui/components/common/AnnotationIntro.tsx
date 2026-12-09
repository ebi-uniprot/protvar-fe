import React, { createContext, useContext } from 'react';
import Loader from '../../elements/Loader';
import { Icon } from '../../elements/Icon';
import { Badge } from '../../elements/Badge';

// The open panel's actions (Help, Share, Close), set by the result row; shown at the right of the title line
export const AnnotationActions = createContext<React.ReactNode>(null);

// A panel's title line: what it shows, "Rich data" when it applies, then the actions
export function AnnotationIntro({ title, richness }: { title: string; richness?: number }) {
  const actions = useContext(AnnotationActions);
  return (
    <div className="annotation-intro">
      <span className="annotation-desc">{title}</span>
      {richness !== undefined && richness > 0.7 && (
        <Badge tone="brand" className="data-richness-badge" title={`Data richness: ${(richness * 100).toFixed(0)}%`}><Icon name="check-circle-fill" /> Rich data</Badge>
      )}
      {actions && <span className="annotation-intro-actions">{actions}</span>}
    </div>
  );
}

// While a panel loads: its title line (so Close is there), then the spinner
export function AnnotationLoading({ title }: { title: string }) {
  return (
    <div className="annotation-data-container">
      <AnnotationIntro title={title} />
      <div className="annotation-loader"><Loader /></div>
    </div>
  );
}
