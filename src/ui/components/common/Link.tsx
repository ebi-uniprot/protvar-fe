import React from "react";
import { Link } from "react-router-dom";
import { linkAllowed, LINK_OFF_TITLE } from "../../../config";

interface LinkProps {
  url: string;
  title?: string;
  text?: string;
}

// Open something in this app from within it: the logo ring + variant atom, drawn inline with no tile so it
// takes its colours from the theme (--pv-mark-*), same tab, scrolled to the top (an in-app route, so no ↗).
// `url` is an app route, e.g. /search?q=rs334. Other sites use the tiled public/images/protvar-mark.svg.
export const PVLink = ({ url,
                     title = "View"} : LinkProps) => {
  // a new result in the same page: start at its top (the router keeps the scroll position)
  return <Link to={url} className="protvar-link" title={title} aria-label={title}
               onClick={() => window.scrollTo({ top: 0 })}>
    <svg className="pv-mark" viewBox="0 0 16 16" width={16} height={16} aria-hidden="true" focusable="false">
      <g fill="none" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
        <polyline className="pv-mark-ring" points="3.67,3.55 1.49,10.25 7.20,14.40 12.91,10.25" />
        <polyline className="pv-mark-var" points="3.67,3.55 10.73,3.55 12.91,10.25" />
      </g>
      <circle className="pv-mark-atom" cx={12.91} cy={10.25} r={2.3} />
    </svg>
  </Link>
}

// A link whose host is switched off in config.json: still looks like a link, muted, but not one (not clickable)
const offTitle = (title?: string) => title ? `${title} (${LINK_OFF_TITLE.toLowerCase()})` : LINK_OFF_TITLE

/**
 * The one link to another site (new tab). linksOff in config.json applies: a switched-off link shows muted, not clickable.
 * - text: the text plus a ↗ arrow (class ext-link)
 * - plain + text: the text only, for IDs in tables and inline (class text-link)
 * - children: any content as given, e.g. a logo; class only if the caller sets one
 */
export const ExtLink = ({ url, title, text, plain, className, children }: {
  url: string, title?: string, text?: string, plain?: boolean, className?: string, children?: React.ReactNode
}) => {
  const cls = className ?? (children ? undefined : plain ? 'text-link' : 'ext-link')
  const content = children ?? (plain ? text : <>{text && `${text} `}<span className="ext-arrow">↗</span></>)
  if (!linkAllowed(url)) return <span className={cls ? `${cls} link-off` : 'link-off'} role="link" aria-disabled="true"
      title={offTitle(title)}>{content}</span>
  return <a href={url} title={title} className={cls} target="_blank" rel="noopener noreferrer">{content}</a>
}
