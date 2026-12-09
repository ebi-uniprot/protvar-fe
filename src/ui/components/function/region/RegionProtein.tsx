import RegionProteinProps from "./RegionProteinProps";
import { EmptyElement } from '../../../../constants/ConstElement';
import {Comment} from "../../../../types/Comment";
import React from "react";
import { Icon } from '../../../elements/Icon';
import { Badge } from "../../../elements/Badge";

function RegionProtein(props: RegionProteinProps & {
  title: string;
  detailComponentGenerator: (comment: Comment) => React.JSX.Element;
}) {
  const { expandedRegionKey, comments, toggleProteinRegion, detailComponentGenerator, title } = props;
  // keyed by position (entries can match, e.g. one per isoform with the same locations); an isoform-specific
  // entry is labelled with its isoform
  const components = comments.flatMap((comment, i) => {
    const detail = detailComponentGenerator(comment);
    return detail === EmptyElement ? [] : [
      <React.Fragment key={i}>
        {comment.molecule && <p className="protein-info-molecule">{comment.molecule}</p>}
        {detail}
      </React.Fragment>
    ];
  });

  if (components.length <= 0) {
    return EmptyElement;
  }

  const isExpanded = expandedRegionKey === title;

  return (
    <div className="protein-info-item">
      <button
        type="button"
        className="collapsible"
        onClick={() => toggleProteinRegion(title)}
        aria-expanded={isExpanded}
      >
        <Icon name="chevron-right" className="chevron-icon" />
        <span className="protein-info-title">{title}</span>
        <Badge count>{components.length}</Badge>
      </button>

      <div className={`collapsible-anim${isExpanded ? ' open' : ''}`}>
        <div className="protein-info-content">
          {components}
        </div>
      </div>
    </div>
  );
}

export default RegionProtein;