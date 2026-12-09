import React from 'react';
import Loader from '../../elements/Loader';
import { Icon } from '../../elements/Icon';
import { Badge } from '../../elements/Badge';

// A panel's title line: what it shows, and "Rich data" when it applies
export function AnnotationIntro({ title, richness }: { title: string; richness?: number }) {
  return (
    <div className="annotation-intro">
      <span className="annotation-desc">{title}</span>
      {richness !== undefined && richness > 0.7 && (
        <Badge tone="brand" className="data-richness-badge" title={`Data richness: ${(richness * 100).toFixed(0)}%`}><Icon name="check-circle-fill" /> Rich data</Badge>
      )}
    </div>
  );
}

// While a panel loads: its title line, then the spinner
export function AnnotationLoading({ title }: { title: string }) {
  return (
    <div className="annotation-data-container">
      <AnnotationIntro title={title} />
      <div className="annotation-loader"><Loader /></div>
    </div>
  );
}
