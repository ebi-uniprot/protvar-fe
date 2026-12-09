import React from 'react';
import { AnnotationIntro } from './AnnotationIntro';

// An open panel with nothing to show: its title line, then the message
export function NoAnnotationData({ title, message }: { title: string; message: string }) {
  return (
    <div className="annotation-data-container">
      <AnnotationIntro title={title} />
      <div className="no-data-message">{message}</div>
    </div>
  );
}
