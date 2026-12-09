import DefaultPageLayout from "../layout/DefaultPageLayout";
import React, {useEffect} from "react";
import EMBLLogo from "../../images/EMBL_logo.svg.png";
import EMBLLogoDark from "../../images/EMBL_logo-dark.png";
import OTLogo from "../../images/open-targets-logo.png";
import OTLogoDark from "../../images/open-targets-logo-dark.png";
import UniprotLogo from "../../images/uniprot-logo.svg";
import UniprotLogoDark from "../../images/uniprot-logo-dark.svg";
import EnsemblLogo from "../../images/ensembl-wordmark.svg";
import EnsemblLogoDark from "../../images/ensembl-wordmark-dark.svg";
import VEPLogo from "../../images/ensembl-vep.svg";
import VEPLogoDark from "../../images/ensembl-vep-dark.svg";
import ThemedImg from "../elements/ThemedImg";
import PDBeLogo from "../../images/pdbe-logo.png";
import CADDLogo from "../../images/cadd-logo.png";
import EVELogo from "../../images/eve-logo.svg";
import EVELogoDark from "../../images/eve-logo-dark.svg";
import GoogleDMLogo from "../../images/dm-logo.png";
import FoldXLogo from "../../images/FoldX-logo.png";
import FoldXLogoDark from "../../images/FoldX-logo-dark.png";
import CrossMapLogo from "../../images/crossmap.png";
import CosmicLogo from "../../images/cosmic.png";
import CosmicLogoDark from "../../images/cosmic-dark.png";
import MolstarLogo from "../../images/molstar.png";
import MolstarLogoDark from "../../images/molstar-dark.png";
import NCBILogo from "../../images/ncbi-logo.svg";
import NCBILogoDark from "../../images/ncbi-logo-dark.svg";
import VarSiteLogo from "../../images/VarSiteLogo.png";
import VarSiteLogoDark from "../../images/VarSiteLogo-dark.png";
import DecipherLogo from "../../images/decipher.png";
import DecipherLogoDark from "../../images/decipher-dark.png";
import Missense3DLogo from "../../images/missense3d-logo.png";
import Missense3DLogoDark from "../../images/missense3d-logo-dark.png";
import AlphaFillLogo from "../../images/alphafill-logo.svg";
import GnomadLogo from "../../images/gnomad-logo.svg";
import GnomadLogoDark from "../../images/gnomad-logo-dark.svg";
import UKFGLogo from "../../images/ukfg-logo.svg";
import UKFGLogoDark from "../../images/ukfg-logo-dark.svg";
import PopEVELogo from "../../images/popeve-logo.png";
import PopEVELogoDark from "../../images/popeve-logo-dark.png";
import {ExtLink} from "../components/common/Link";
import {StatsGrid} from "./release/Statistics";
import {
  ALPHAFOLD_HOME_URL,
  CADD_HOME_URL,
  CC_BY_URL,
  COSMIC_HOME_URL,
  CROSSMAP_URL,
  DECIPHER_URL,
  EBI_PERSON_URL,
  EBI_PRIVACY_URL,
  EBI_TEAM_URL,
  EBI_TERMS_URL,
  EMBL_DE_URL,
  ENSEMBL_HOME_URL,
  ENSEMBL_VEP_URL,
  EVE_URL,
  FOLDX_URL,
  MOLSTAR_URL,
  NCBI_URL,
  OPEN_TARGETS_URL,
  PDBE_URL,
  PROTVAR_PAPER_URL,
  PROTVAR_VIDEO_URL,
  UNIPROT_HOME_URL,
  VARSITE_URL, AVI_INFO_URL, PANGOLIN_INFO_URL,
  MISSENSE3D_HOME_URL, ALPHAFILL_HOME_URL, GNOMAD_HOME_URL, UKFG_URL,
  GOOGLE_DEEPMIND_URL, ALPHAMISSENSE_PAPER_URL, POPEVE_HOME_URL, ESM1B_PAPER_URL,
  REFSEQ_HOME_URL, DBSNP_URL, CLINVAR_RCV_URL
} from "../../constants/ExternalUrls";
import { Icon } from '../elements/Icon';
import {appConfig} from '../../config'
import { Card } from "../elements/Card";

// Data & tools tiles. Caption only where the logo doesn't carry the name (`caption`),
// or `links` when one logo stands for several resources.
interface AckLink { label: string; url: string }
interface AckTool { name: string; url: string; logo?: string; logoDark?: string; caption?: boolean; prefix?: string; links?: AckLink[] }

const ACK_GROUPS: { title: string; tools: AckTool[] }[] = [
  { title: "Genome & mapping", tools: [
    { name: "UniProt", url: UNIPROT_HOME_URL, logo: UniprotLogo, logoDark: UniprotLogoDark },
    { name: "Ensembl", url: ENSEMBL_HOME_URL, logo: EnsemblLogo, logoDark: EnsemblLogoDark },
    { name: "Ensembl VEP", url: ENSEMBL_VEP_URL, logo: VEPLogo, logoDark: VEPLogoDark },
    { name: "NCBI", url: NCBI_URL, logo: NCBILogo, logoDark: NCBILogoDark, links: [
      { label: "RefSeq", url: REFSEQ_HOME_URL }, { label: "dbSNP", url: DBSNP_URL }, { label: "ClinVar", url: CLINVAR_RCV_URL },
    ]},
    { name: "CrossMap", url: CROSSMAP_URL, logo: CrossMapLogo },
  ]},
  { title: "Population & clinical", tools: [
    { name: "gnomAD", url: GNOMAD_HOME_URL, logo: GnomadLogo, logoDark: GnomadLogoDark },
    { name: "COSMIC", url: COSMIC_HOME_URL, logo: CosmicLogo, logoDark: CosmicLogoDark },
    { name: "DECIPHER", url: DECIPHER_URL, logo: DecipherLogo, logoDark: DecipherLogoDark },
  ]},
  { title: "Variant effect predictions", tools: [
    { name: "Google DeepMind", url: GOOGLE_DEEPMIND_URL, logo: GoogleDMLogo, prefix: "Alpha", links: [
      { label: "Missense", url: ALPHAMISSENSE_PAPER_URL },
      { label: "Genome", url: AVI_INFO_URL },
      { label: "Fold", url: ALPHAFOLD_HOME_URL },
    ]},
    { name: "CADD", url: CADD_HOME_URL, logo: CADDLogo, caption: true },
    { name: "EVE", url: EVE_URL, logo: EVELogo, logoDark: EVELogoDark },
    { name: "popEVE", url: POPEVE_HOME_URL, logo: PopEVELogo, logoDark: PopEVELogoDark },
    { name: "ESM1b", url: ESM1B_PAPER_URL },
    { name: "Pangolin", url: PANGOLIN_INFO_URL },
  ]},
  { title: "Structure", tools: [
    { name: "PDBe", url: PDBE_URL, logo: PDBeLogo, caption: true },
    { name: "AlphaFill", url: ALPHAFILL_HOME_URL, logo: AlphaFillLogo },
    { name: "Missense3D", url: MISSENSE3D_HOME_URL, logo: Missense3DLogo, logoDark: Missense3DLogoDark },
    { name: "FoldX", url: FOLDX_URL, logo: FoldXLogo, logoDark: FoldXLogoDark },
    { name: "VarSite", url: VARSITE_URL, logo: VarSiteLogo, logoDark: VarSiteLogoDark, caption: true },
    { name: "Mol*", url: MOLSTAR_URL, logo: MolstarLogo, logoDark: MolstarLogoDark },
  ]},
];

const AckTile = ({ tool }: { tool: AckTool }) => (
  <div className="about-ack-item">
    <ExtLink url={tool.url} title={tool.name} className="about-ack-logo">
      {tool.logo
        ? tool.logoDark
          ? <ThemedImg light={tool.logo} dark={tool.logoDark} alt={tool.name} />
          : <img src={tool.logo} loading="lazy" alt={tool.name} />
        : <span className="about-ack-name">{tool.name}</span>}
    </ExtLink>
    {tool.logo && (tool.caption || tool.links) && (
      <div className="about-ack-caption">
        {/* prefix shared by the links, e.g. Alpha Missense · Genome · Fold */}
        {tool.prefix && <><b>{tool.prefix}</b>{' '}</>}
        {(tool.links ?? [{ label: tool.name, url: tool.url }]).map((l, i) => (
          <React.Fragment key={l.label}>
            {i > 0 && ' · '}
            <ExtLink url={l.url} title={(tool.prefix ?? '') + l.label}>{l.label}</ExtLink>
          </React.Fragment>
        ))}
      </div>
    )}
  </div>
);

function AboutPageContent() {
  useEffect(() => {
    document.title = `About | ${appConfig.title}`;
  }, []);

  return (
    <div className="container">
      <h1 className="page-header">About ProtVar</h1>

      {/* What is ProtVar */}
      <section className="about-section">
        <p>
          ProtVar is a regularly updated and maintained human variant annotation and assessment
          web tool offering flexibility and ease of accessibility and integration. It combines
          data and analysis from a range of resources to bring together genomic, protein sequence,
          structure and function as well as structural insights and predictions to better understand
          the potential effects of missense variation on humans.
        </p>
      </section>

      {/* ProtVar in numbers */}
      <section className="about-section">
        <h6 className="about-section-title">ProtVar in numbers</h6>
        <StatsGrid />
      </section>

      {/* Resources */}
      <section className="about-section">
        <h6 className="about-section-title">Resources</h6>
        <div className="about-resources">
          <Card as="a" interactive className="about-resource-card" href={PROTVAR_VIDEO_URL} target="_blank" rel="noreferrer">
            <Icon name="play-circle" className="about-resource-icon" />
            <span>Launch webinar</span>
          </Card>
          <Card as="a" interactive className="about-resource-card" href="ProtVar_Jan_2024.pdf" target="_blank" rel="noreferrer">
            <Icon name="file-pdf" className="about-resource-icon" />
            <span>Presentation (Jan 2024)</span>
          </Card>
          <Card as="a" interactive className="about-resource-card" href="ProtVar_tutorial.pdf" target="_blank" rel="noreferrer">
            <Icon name="file-pdf" className="about-resource-icon" />
            <span>Tutorial (Sep 2023)</span>
          </Card>
        </div>
      </section>

      {/* How to cite */}
      <section className="about-section">
        <h6 className="about-section-title">How to cite</h6>
        <div className="about-cite-box">
          <Icon name="quote" className="about-cite-icon" />
          <p>
            James D Stephenson, Prabhat Totoo, David F Burke, Jürgen Jänes, Pedro Beltrao, Maria J Martin,
            ProtVar: mapping and contextualizing human missense variation,{' '}
            <i>Nucleic Acids Research</i>, 2024.{' '}
            <ExtLink url={PROTVAR_PAPER_URL} text={PROTVAR_PAPER_URL} />
          </p>
        </div>
      </section>

      {/* Development team */}
      <section className="about-section">
        <h6 className="about-section-title">Development team</h6>
        <p>
          ProtVar is developed and maintained within the{' '}
          <a href={EBI_TEAM_URL} target="_blank" rel="noreferrer">
            UniProt protein function development
          </a>{' '}team at EMBL-EBI by{' '}
          <a href={EBI_PERSON_URL + "james-stephenson"} target="_blank" rel="noreferrer">James Stephenson</a>{' '}
          and{' '}
          <a href={EBI_PERSON_URL + "prabhat-totoo"} target="_blank" rel="noreferrer">Prabhat Totoo</a>.
        </p>
      </section>

      {/* Funding */}
      <section className="about-section">
        <h6 className="about-section-title">Funding</h6>
        <p>ProtVar is funded by</p>
        <div className="about-funder-logos">
          <ExtLink url={EMBL_DE_URL} title="EMBL">
            <ThemedImg light={EMBLLogo} dark={EMBLLogoDark} alt="EMBL" className="about-funder-logo" />
          </ExtLink>
          <ExtLink url={OPEN_TARGETS_URL} title="Open Targets">
            <ThemedImg light={OTLogo} dark={OTLogoDark} alt="Open Targets" className="about-funder-logo" />
          </ExtLink>
          <ExtLink url={UKFG_URL} title="UK Human Functional Genomics Initiative">
            <ThemedImg light={UKFGLogo} dark={UKFGLogoDark} alt="UK Human Functional Genomics Initiative" className="about-funder-logo" />
          </ExtLink>
        </div>
      </section>

      {/* Data & tools */}
      <section className="about-section">
        <h6 className="about-section-title">Data &amp; tools</h6>
        <p>We gratefully acknowledge the following resources whose data and tools power ProtVar.</p>
        {ACK_GROUPS.map(group => (
          <div key={group.title} className="about-ack-group">
            <p className="about-ack-group-title">{group.title}</p>
            <div className="about-ack-grid">
              {group.tools.map(tool => <AckTile key={tool.name} tool={tool} />)}
            </div>
          </div>
        ))}
      </section>

      {/* Licence & legal */}
      <section className="about-section about-section--legal">
        <h6 className="about-section-title">Licence &amp; disclaimer</h6>
        <p>
          Except where otherwise noted, content on this site is licensed under a{' '}
          <a href={CC_BY_URL} target="_blank" rel="noreferrer">
            Creative Commons Attribution 4.0 International (CC BY 4.0) License
          </a>.
        </p>
        <p>
          We make no warranties regarding the correctness of the data, and disclaim liability for damages
          resulting from its use. We cannot provide unrestricted permission regarding the use of the data,
          as some data may be covered by patents or other rights.
        </p>
        <p>
          Any medical or genetic information is provided for research, educational and informational
          purposes only. It is not in any way intended to be used as a substitute for professional medical
          advice, diagnosis, treatment or care.
        </p>
        <p>
          This website uses cookies, and the limited processing of your personal data in order to function.
          By using the site you are agreeing to this as outlined in our{' '}
          <a href={EBI_PRIVACY_URL} target="_blank" rel="noreferrer">Privacy Notice</a>
          {' '}and{' '}
          <a href={EBI_TERMS_URL} target="_blank" rel="noreferrer">Terms of Use</a>.
        </p>
      </section>
    </div>
  )
}

function AboutPage() {
  return <DefaultPageLayout content={<AboutPageContent/>}/>
}

export default AboutPage;
