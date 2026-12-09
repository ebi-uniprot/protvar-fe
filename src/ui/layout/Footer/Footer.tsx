import FooterStatus from './FooterStatus';
import CiteSection from './CiteSection';
import { ExtLink } from '../../components/common/Link';
import React from 'react';
import { CookieConsent } from "react-cookie-consent";
import { GA_ID } from '../../../constants/const';
import EMBLEBILogo from '../../../images/embl-ebi-logo.svg';
import openTargetsLogo from '../../../images/open-targets-logo.png';
import openTargetsLogoDark from '../../../images/open-targets-logo-dark.png';
import uniprotLogo from '../../../images/uniprot-logo.svg';
import uniprotLogoDark from '../../../images/uniprot-logo-dark.svg';
import ensemblLogo from '../../../images/ensembl-wordmark.svg';
import ensemblLogoDark from '../../../images/ensembl-wordmark-dark.svg';
import vepLogo from '../../../images/ensembl-vep.svg';
import vepLogoDark from '../../../images/ensembl-vep-dark.svg';
import ThemedImg from '../../elements/ThemedImg';
import pdbeLogo from '../../../images/pdbe-logo.png';
import decipherLogo from '../../../images/decipher.png';
import decipherLogoDark from '../../../images/decipher-dark.png';
import ukfgLogo from '../../../images/ukfg-logo.svg';
import ukfgLogoDark from '../../../images/ukfg-logo-dark.svg';
import {
  CC_BY_URL,
  DECIPHER_URL,
  EBI_PRIVACY_URL,
  EBI_TERMS_URL,
  EBI_URL,
  EMBL_URL,
  ENSEMBL_HOME_URL,
  ENSEMBL_VEP_URL,
  OPEN_TARGETS_URL,
  PDBE_URL,
  UNIPROT_HOME_URL,
  UKFG_URL
} from "../../../constants/ExternalUrls";

const Footer: React.FC = () => {
  return (
    <footer id="footer-target">
      <CiteSection />

      {/* Partners section */}
      <div className="pv-footer">
        <div className="partners-section">
          <p className="partners-heading">In collaboration with our partners</p>
          <div className="partner-logos">
            <ExtLink url={UNIPROT_HOME_URL} title="UniProt">
              <ThemedImg light={uniprotLogo} dark={uniprotLogoDark} alt="UniProt" className="collaborator-img" />
            </ExtLink>
            <ExtLink url={OPEN_TARGETS_URL} title="Open Targets">
              <ThemedImg light={openTargetsLogo} dark={openTargetsLogoDark} alt="Open Targets" className="collaborator-img" />
            </ExtLink>
            <ExtLink url={UKFG_URL} title="UK Human Functional Genomics Initiative">
              <ThemedImg light={ukfgLogo} dark={ukfgLogoDark} alt="UK Human Functional Genomics Initiative" className="collaborator-img" />
            </ExtLink>
            <ExtLink url={DECIPHER_URL} title="DECIPHER">
              <ThemedImg light={decipherLogo} dark={decipherLogoDark} alt="DECIPHER" className="collaborator-img" />
            </ExtLink>
            <ExtLink url={ENSEMBL_HOME_URL} title="Ensembl">
              <ThemedImg light={ensemblLogo} dark={ensemblLogoDark} alt="Ensembl" className="collaborator-img collaborator-wordmark" />
            </ExtLink>
            <ExtLink url={ENSEMBL_VEP_URL} title="Ensembl VEP">
              <ThemedImg light={vepLogo} dark={vepLogoDark} alt="Ensembl VEP" className="collaborator-img collaborator-wordmark" />
            </ExtLink>
            <ExtLink url={PDBE_URL} title="PDBe">
              <img src={pdbeLogo} loading="lazy" alt="PDBe" className="collaborator-img" />
            </ExtLink>
          </div>
        </div>
      </div>

      <FooterStatus />

      {/* EBI institutional footer */}
      <div className="ebi-footer">
        <div className="ebi-footer-inner">
          <a href={EBI_URL} target="_blank" rel="noreferrer" className="ebi-footer-logo">
            <img src={EMBLEBILogo} alt="EMBL-EBI" height="30" />
          </a>
          <p className="ebi-footer-tagline">
            EMBL-EBI, Wellcome Genome Campus, Hinxton, Cambridgeshire, CB10 1SD, UK.
          </p>
          <p className="ebi-footer-copyright">
            Copyright © EMBL {new Date().getFullYear()}
            <span className="ebi-footer-sep">·</span>
            EMBL-EBI is part of the{' '}
            <a href={EMBL_URL} target="_blank" rel="noreferrer">European Molecular Biology Laboratory</a>
            <span className="ebi-footer-sep">·</span>
            <a href={EBI_TERMS_URL} target="_blank" rel="noreferrer">Terms of use</a>
            <span className="ebi-footer-sep">·</span>
            Licensed under{' '}
            <a href={CC_BY_URL} target="_blank" rel="noreferrer">CC BY 4.0</a>
          </p>
        </div>
      </div>

      {GA_ID && <CookieConsent
        location="bottom"
        buttonText="I agree, dismiss this banner"
        cookieName="dismiss-banner"
      >
        <div className="cookie-notice">
          This website uses cookies including Google Analytics. By using the site you are agreeing to this as
          outlined in our{' '}
          <a
            target="_blank"
            rel="noreferrer"
            href={EBI_PRIVACY_URL}
          >
            Privacy Notice
          </a>{' '}
          and{' '}
          <a
            target="_blank"
            rel="noreferrer"
            href={EBI_TERMS_URL}
          >
            Terms of Use
          </a>.<br />
          We do not use any of these services to track you individually or collect personal data.
        </div>
      </CookieConsent>}
    </footer>
  );
};

export default Footer;