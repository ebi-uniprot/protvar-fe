import React, { createContext, useContext, useEffect } from 'react';
import { Icon } from '../../elements/Icon';
import { Badge } from '../../elements/Badge';

// A panel reports how complete its data is; the result row shows "Rich data" in the panel's tab bar
export const RichnessReport = createContext<(richness: number) => void>(() => {});

export function useReportRichness(richness: number) {
  const report = useContext(RichnessReport);
  useEffect(() => { report(richness); }, [report, richness]);
}

export function RichDataBadge({ richness }: { richness: number }) {
  if (richness <= 0.7) return null;
  return (
    <Badge tone="brand" className="data-richness-badge" title={`Data richness: ${(richness * 100).toFixed(0)}%`}>
      <Icon name="check-circle-fill" /> Rich data
    </Badge>
  );
}
