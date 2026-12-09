import { PDB_URL_INTERFACE_BY_PROTEIN } from '../../../../constants/ExternalUrls';
import {PdbeStructure} from "../../../../types/PdbeStructure";
import { groupBy } from "../../../../utills/Util";
import React from "react";
import {PvStructureViewer} from "../viewer/PvStructureViewer";
import {useStructureUrl} from "../useStructureUrl";
import {ExtLink} from "../../common/Link";
import { Badge } from "../../../elements/Badge";
import { Card } from "../../../elements/Card";

interface PdbeStructureTableProps {
  isoFormAccession: string;
  pdbeData: PdbeStructure[];
  selectedPdbId: string;
  setSelected: any;
  viewer: PvStructureViewer;
  urlParams: ReturnType<typeof useStructureUrl>;
}

function PdbeStructures({ isoFormAccession, pdbeData, selectedPdbId, setSelected, viewer, urlParams }: PdbeStructureTableProps) {
  const grouped = groupBy(pdbeData, "pdbId");
  const count = Object.keys(grouped).length;
  const cards: Array<React.JSX.Element> = [];

  if (!pdbeData || pdbeData.length === 0) {
    return (
      <>
        <div className="structure-section-header">
          PDBe Experimental Structure
        </div>
        <div className="no-structures-msg">No experimental structures available</div>
      </>
    );
  }

  // pdbeData is pre-sorted by resolution in StructureData.tsx, so iterating
  // the grouped keys in insertion order preserves that ordering here.
  for (let id in grouped) {
    const chains = grouped[id].sort((a, b) => a.chainId.localeCompare(b.chainId));
    const first = chains[0];
    const isSelected = selectedPdbId === id;
    const tooltip = chains.map(c => `${c.pdbId}  Chain ${c.chainId}  Pos ${c.start}  ${c.resolution} Å  ${c.experimentalMethod}`).join('\n');

    cards.push(
      <Card as="button" type="button"
        key={id} compact interactive selected={isSelected} className="pdb-structure-card"
        title={tooltip}
        onClick={() => {
          setSelected(first);
          urlParams.setStructure("pdb", first.pdbId);
          urlParams.clearIncompatibleActions("pdb");
          viewer.loadPdb(first.pdbId, first.start, first.chainId);
        }}
      >
        <span className="pdb-card-id">{id}</span>
        <span className="pdb-card-chain">{chains.map(c => c.chainId).join(', ')}</span>
        <span className="pdb-card-pos">{first.start}</span>
        <span className="pdb-card-resolution">{first.resolution ? `${first.resolution}` : '–'}</span>
        <span className="pdb-card-method">{first.experimentalMethod}</span>
      </Card>
    );
  }

  return (
    <>
      <div className="structure-section-header">
        PDBe Experimental Structure <ExtLink url={PDB_URL_INTERFACE_BY_PROTEIN + isoFormAccession} title="View in PDBe" />
        <Badge count>{count}</Badge>
      </div>
      <div className="structure-col-header pdb-col-header">
        <span>ID</span>
        <span>Chain</span>
        <span>Pos</span>
        <span>Res (Å)</span>
        <span>Method</span>
      </div>
      <div className="structure-rows-scroll">
        {cards}
      </div>
    </>
  );
}

export default PdbeStructures;
