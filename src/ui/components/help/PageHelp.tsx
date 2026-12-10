import React, { useContext, useEffect, useRef, useState } from 'react';
import { BookOpen, ChevronDown } from 'lucide-react';
import { AppContext } from '../../App';
import { HelpContent } from './HelpContent';

export interface HelpTopic {
  name: string;    // help page (public/markdown/<name>.md or a content component), as HelpContent takes it
  title: string;
  section?: string;   // open the page at this anchor
}

// "Help for this page/panel": one Help button, or "Help ▾" listing the topics when there are several. Each topic
// opens in the help drawer. All of Help is in the sidebar.
const PageHelp: React.FC<{ topics: HelpTopic[]; label?: string }> = ({ topics, label = 'this page' }) => {
  const state = useContext(AppContext);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const show = (t: HelpTopic) => {
    setOpen(false);
    state.updateState('drawer', <HelpContent name={t.name} section={t.section} />);
  };

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  if (!topics.length) return null;
  if (topics.length === 1)
    return (
      <button type="button" className="help-menu-btn" title={`Help: ${topics[0].title}`} onClick={() => show(topics[0])}>
        <BookOpen size={15} strokeWidth={1.75} aria-hidden="true" /> Help
      </button>
    );

  return (
    <div className="help-menu" ref={ref}>
      <button type="button" className="help-menu-btn" aria-haspopup="menu" aria-expanded={open}
              onClick={() => setOpen(o => !o)}>
        <BookOpen size={15} strokeWidth={1.75} aria-hidden="true" /> Help
        <ChevronDown size={14} strokeWidth={1.75} aria-hidden="true" />
      </button>
      {open && (
        <div className="help-menu-list" role="menu" aria-label={`Help: ${label}`}>
          {topics.map(t => (
            <button key={t.title} type="button" role="menuitem" onClick={() => show(t)}>{t.title}</button>
          ))}
        </div>
      )}
    </div>
  );
};

export default PageHelp;
