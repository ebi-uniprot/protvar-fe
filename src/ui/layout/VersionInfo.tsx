import React from 'react';
import { Link } from 'react-router';
import { RELEASE } from '../../constants/BrowserPaths';

const VersionInfo: React.FC = () => {
  return (
    <div className="version-info">
      <Link to={`${RELEASE}?tab=notes`} className="version-pill" title="Release notes">
        UI {import.meta.env.VITE_UI} · API {import.meta.env.VITE_API} · Data {import.meta.env.VITE_UNIPROT}
      </Link>
      <div className="version-panel">
        <div className="data-header">Data release: UniProt {import.meta.env.VITE_UNIPROT}</div>
        <div>Ensembl {import.meta.env.VITE_ENSEMBL}</div>
        <div>CADD {import.meta.env.VITE_CADD}</div>
        <div>popEVE {import.meta.env.VITE_POPEVE}</div>
        <div>Missense3D {import.meta.env.VITE_M3D}</div>
        <div>dbSNP {import.meta.env.VITE_DBSNP}</div>
        <div>COSMIC {import.meta.env.VITE_COSMIC}</div>
        <div>ClinVar {import.meta.env.VITE_CLINVAR}</div>
        <div>gnomAD {import.meta.env.VITE_GNOMAD}</div>
      </div>
    </div>
  );
};

export default VersionInfo;