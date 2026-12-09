import React from 'react';
import { Link } from 'react-router-dom';
import { RELEASE } from '../../constants/BrowserPaths';

const VersionInfo: React.FC = () => {
  return (
    <div className="version-info">
      <Link to={`${RELEASE}?tab=notes`} className="version-pill" title="Release notes">
        UI {import.meta.env.REACT_APP_UI} · API {import.meta.env.REACT_APP_API} · Data {import.meta.env.REACT_APP_UNIPROT}
      </Link>
      <div className="version-panel">
        <div className="data-header">Data release: UniProt {import.meta.env.REACT_APP_UNIPROT}</div>
        <div>Ensembl {import.meta.env.REACT_APP_ENSEMBL}</div>
        <div>CADD {import.meta.env.REACT_APP_CADD}</div>
        <div>popEVE {import.meta.env.REACT_APP_POPEVE}</div>
        <div>Missense3D {import.meta.env.REACT_APP_M3D}</div>
        <div>dbSNP {import.meta.env.REACT_APP_DBSNP}</div>
        <div>COSMIC {import.meta.env.REACT_APP_COSMIC}</div>
        <div>ClinVar {import.meta.env.REACT_APP_CLINVAR}</div>
        <div>gnomAD {import.meta.env.REACT_APP_GNOMAD}</div>
      </div>
    </div>
  );
};

export default VersionInfo;