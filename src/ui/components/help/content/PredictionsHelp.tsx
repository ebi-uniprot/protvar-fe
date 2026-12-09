import React, { useContext } from 'react';
import { Link } from 'react-router';
import { AppContext } from '../../../App';
import { HELP } from '../../../../constants/BrowserPaths';
import { PredictionRadar } from '../../function/prediction/PredictionRadar';
import { PredictionStrips } from '../../function/prediction/PredictionStrips';
import { CONSERV_SCORE_ATTR } from '../../function/prediction/ConservPred';
import { AM_SCORE_ATTR } from '../../function/prediction/AlphaMissensePred';
import { AVI_SCORE_ATTR } from "../../function/prediction/AviScorePred";
import { PANGOLIN_SCORE_ATTR } from "../../function/prediction/PangolinPred";
import { PANGOLIN_INFO_URL, PANGOLIN_DATA_URL } from "../../../../constants/ExternalUrls";
import { CADD_SCORE_ATTR } from '../../function/prediction/CaddScorePred';
import { ESM_SCORE_ATTR } from '../../function/prediction/EsmPred';
import { POPEVE_SCORE_ATTR } from '../../function/prediction/PopEvePred';
import { FOLDX_SCORE_ATTR } from '../../function/prediction/FoldxPred';
import { M3D_SCORE_ATTR } from '../../function/prediction/Missense3dPred';
import { POCKET_CONFIDENCE_BANDS, INTERACTION_CONFIDENCE_BANDS } from '../../function/utils/confidenceUtils';
import { LegendCategories } from '../../common/LegendCategories';
import { AFConfidenceLegend } from '../../structure/alphafoldConfidence';
import {PUBMED_URL} from "../../../../constants/ExternalUrls";
import { Icon } from '../../../elements/Icon';
import { Badge } from "../../../elements/Badge";

const PATHOGENIC_EXAMPLE = {
  conservScore:  { score: 0.93 },
  aviScore:      '31.2',
  amScore:       { amPathogenicity: 0.91, amClass: 'PATHOGENIC' },
  caddScore:     '34.2',
  esmScore:      { score: -16.5 },
  popEveScore:   { popeve: -6.1, gapFreq: 0.1, poppedEve: 0, poppedEsm1v: 0, eve: 0, esm1v: 0 },
  foldxs:        [{ proteinAcc: '', position: 0, afId: '', afPos: 0, wildType: 'A', mutatedType: 'g', foldxDdg: 3.4, plddt: 80, numFragments: 1 }],
  m3dPred:       { prediction: 'DAMAGING', damagingFeature: '-' },
};

const BENIGN_EXAMPLE = {
  conservScore:  { score: 0.18 },
  aviScore:      '4.1',
  amScore:       { amPathogenicity: 0.05, amClass: 'BENIGN' },
  caddScore:     '5.8',
  esmScore:      { score: -1.9 },
  popEveScore:   undefined,
  foldxs:        [{ proteinAcc: '', position: 0, afId: '', afPos: 0, wildType: 'A', mutatedType: 'g', foldxDdg: 0.4, plddt: 80, numFragments: 1 }],
  m3dPred:       { prediction: 'non-damaging', damagingFeature: '-' },
};

// AlphaFold help body, under the AlphaFold H3 in PredictionsHelp (opened from the
// Structure tab's "Predictions" link, at its structure-based part).
export const AlphaFoldHelpContent: React.FC = () => (
  <>
    <p>
      AlphaFold is the predicted protein structure that ProtVar's structure-based annotations are
      built on. Two confidence layers accompany it: pLDDT (per-residue) and PAE (per-residue-pair).
    </p>
    <h4>Model Confidence</h4>
    <p>
      AlphaFold produces a per-residue confidence score (pLDDT) between 0 and 100. Some regions with
      low pLDDT may be unstructured in isolation.
    </p>
    <AFConfidenceLegend />
    <h4>Predicted Aligned Error (PAE)</h4>
    <p>
      The colour at position (x, y) indicates AlphaFold's expected position error at residue x, when
      the predicted and true structures are aligned on residue y. This is useful for assessing
      inter-domain accuracy.
    </p>
  </>
);

export const PredictionsHelp: React.FC = () => {
  const { stdColor, updateState } = useContext(AppContext);

  return (
    <div className="help-content">
      <h1 id="predictions">Predictions</h1>

      <label className="toggle-switch" title="Toggle between standardised and original source colours">
        <input type="checkbox" checked={stdColor} onChange={() => updateState('stdColor', !stdColor)} />
        <span className="toggle-track"><span className="toggle-thumb"></span></span>
        <span className="toggle-label">ProtVar colours</span>
      </label>

      <hr />

      <h2>Contents</h2>
      <ol>
        <li><Link to={`${HELP}#predictions:overview`}>Predictions Agreement</Link></li>
        <li><Link to={`${HELP}#predictions:radar`}>Score Radar</Link> (experimental)</li>
        <li><Link to={`${HELP}#predictions:conservation`}>Conservation</Link></li>
        <li><Link to={`${HELP}#predictions:pathogenicity`}>Pathogenicity Predictions</Link>
          <ul>
            <li><Link to={`${HELP}#predictions:am`}>AlphaMissense</Link></li>
            <li><Link to={`${HELP}#predictions:cadd`}>CADD</Link></li>
            <li><Link to={`${HELP}#predictions:avi`}>AlphaGenome Variant Impact (AVI)</Link></li>
            <li><Link to={`${HELP}#predictions:pangolin`}>Pangolin (splicing)</Link></li>
            <li><Link to={`${HELP}#predictions:esm`}>ESM-1b</Link></li>
            <li><Link to={`${HELP}#predictions:popeve`}>PopEVE</Link></li>
          </ul>
        </li>
        <li><Link to={`${HELP}#predictions:structure`}>Structure-based Annotations</Link>
          <ul>
            <li><Link to={`${HELP}#predictions:alphafold`}>AlphaFold</Link></li>
            <li><Link to={`${HELP}#predictions:foldx`}>FoldX — Stability Change (ΔΔG)</Link></li>
            <li><Link to={`${HELP}#predictions:m3d`}>Missense3D</Link></li>
            <li><Link to={`${HELP}#predictions:pockets`}>Pockets containing the variant</Link></li>
            <li><Link to={`${HELP}#predictions:interfaces`}>Protein–Protein interfaces containing the variant</Link></li>
          </ul>
        </li>
      </ol>

      <hr />

      <h2 id="predictions:overview">Predictions Agreement</h2>
      <p>
        The <strong>Agreement</strong> view (the second view of the Predictions panel, after the Table) puts every available score for a variant
        on one page, so you can see at a glance whether the tools agree.
      </p>

      <div className="help-strips-row">
        <div className="help-strips-item">
          <p className="help-strips-label">Likely pathogenic</p>
          <PredictionStrips {...PATHOGENIC_EXAMPLE} />
        </div>
        <div className="help-strips-item">
          <p className="help-strips-label">Likely benign (popEVE not available)</p>
          <PredictionStrips {...BENIGN_EXAMPLE} />
        </div>
      </div>

      <ul>
        <li>
          <strong>Pathogenicity predictors</strong> (AlphaMissense, CADD, ESM-1b, popEVE) each get a track on
          the tool's own scale, shaded benign / uncertain / pathogenic. The tracks are stretched so every
          tool's cut-offs fall on the same two lines: a dot left of the first line is that tool's benign
          call, right of the second its pathogenic call. Hover a row to see the tool's cut-offs.
        </li>
        <li>
          <strong>The summary line</strong> counts the calls of the predictors that have a score
          ("3 of 4 predictors call pathogenic"). A predictor without a score is listed as
          <em> not available</em>, never as a low score.
        </li>
        <li>
          <strong>Other evidence</strong> (AVI rank, Pangolin splicing, conservation, FoldX, Missense3D) is
          shown on plain scales and is not counted: these are not pathogenicity calls on their own.
        </li>
        <li>
          Dots use the same colours as the table, and follow the standardised / source colour toggle.
        </li>
      </ul>

      <h2 id="predictions:radar">
        ProtVar Score Radar{' '}
        <Badge tone="violet" className="pv-badge--super">
          <Icon name="flask" /> experimental
        </Badge>
      </h2>
      <p>
        A radar chart summarises the available prediction scores for a variant in a single view.
        Each axis is one tool, stretched so that the tool's pathogenic cut-off sits on the dashed ring:
        a point outside the ring is above that tool's cut-off, a point inside is below it.
      </p>

      <div className="help-radar-row">
        <div className="help-radar-item">
          <PredictionRadar {...PATHOGENIC_EXAMPLE} size={160} />
          <p className="help-radar-label">Likely pathogenic</p>
        </div>
        <div className="help-radar-item">
          <PredictionRadar {...BENIGN_EXAMPLE} size={160} />
          <p className="help-radar-label">Likely benign</p>
        </div>
      </div>

      <ul>
        <li>
          <strong>Missing scores</strong> are left out of the shape: the axis is dashed and its label greyed,
          rather than the score being drawn at the centre (which would look benign).
        </li>
        <li>
          <strong>Fill colour</strong> shows where the scores sit on average: blue when most are inside the
          ring (below their cut-offs), red when most are outside, grey for a mixed picture.
        </li>
        <li>
          <strong>AVI</strong> (a genome-wide rank) has 20, the top 1%, on the ring; <strong>Pangolin</strong> is
          outside the ring when a significant splice change is predicted; <strong>Missense3D</strong> is a yes/no
          call (outside = damaging). Conservation is not on the radar: it is evidence, not a prediction.
        </li>
      </ul>

      <h2 id="predictions:conservation">Conservation</h2>
      <p>
        Inter-species amino acid conservation based on UniRef90 sequence alignments using the ScoreCons
        algorithm (<a href={PUBMED_URL + "11093265"} target="_blank" rel="noreferrer">PubMed 11093265</a>).
        Scored from 0 (no conservation) to 1 (complete conservation).
      </p>
      <LegendCategories attrs={CONSERV_SCORE_ATTR} stdColor={stdColor} />

      <h2 id="predictions:pathogenicity">Pathogenicity Predictions</h2>
      <p>Predictions relating to the probability that the variant has a pathogenic or benign consequence.</p>

      <h3 id="predictions:am">AlphaMissense</h3>
      <p>
        A deep learning model based on structural context and population frequencies
        (<a href={PUBMED_URL + "37733863"} target="_blank" rel="noreferrer">PubMed 37733863</a>).
        Scores range from 0 (least deleterious) to 1 (most deleterious). Category ranges vary and are
        provided by AlphaMissense.
      </p>
      <LegendCategories attrs={Object.values(AM_SCORE_ATTR)} stdColor={stdColor} />

      <h3 id="predictions:cadd">CADD</h3>
      <p>
        Scaled Combined Annotation-Dependent Depletion scores
        (<a href={PUBMED_URL + "30371827"} target="_blank" rel="noreferrer">PubMed 30371827</a>).
        An integrative annotation score built from genomic features. Scores are relative to all other
        scores, log10-scaled, with higher values representing a more deleterious variant consequence.
      </p>
      <LegendCategories attrs={CADD_SCORE_ATTR} stdColor={stdColor} />

      <h3 id="predictions:avi">AlphaGenome Variant Impact (AVI)</h3>
      <p>
        AVI score from Google DeepMind's{' '}
        <a href="https://deepmind.google.com/science/alphagenome/" target="_blank" rel="noreferrer">AlphaGenome</a> Atlas.
        It combines AlphaGenome's predicted molecular effects (such as splicing, chromatin and expression) with
        AlphaMissense, conservation and loss-of-function annotations into one genome-wide score. It is PHRED-scaled
        like CADD: the score ranks a variant against all possible SNVs in the genome, so 10 is the top 10%, 20 the
        top 1% and 30 the top 0.1%.
      </p>
      <p>
        AlphaGenome publishes no categories for AVI, and its authors advise ranking variants rather than applying a
        fixed cut-off. ProtVar therefore groups scores by their genome-wide rank, using the same breakpoints as CADD.
        The bands describe how unusual a variant's predicted impact is, not whether it is pathogenic.
      </p>
      <LegendCategories attrs={AVI_SCORE_ATTR} stdColor={stdColor} />

      <h3 id="predictions:pangolin">Pangolin (splicing)</h3>
      <p>
        Pangolin (<a href={PANGOLIN_INFO_URL} target="_blank" rel="noreferrer">Zeng &amp; Li 2022</a>) is a deep
        learning model that predicts how a variant changes splicing. It compares the reference and variant sequence
        and reports the largest predicted <strong>gain</strong> (a new or stronger splice site) and{' '}
        <strong>loss</strong> (a weaker or lost splice site) of splice-site usage within 50 nucleotides, and where
        they are relative to the variant. The scores are masked with GENCODE splice sites, so only real gains and
        losses count. ProtVar shows the larger of the two, from 0 (no change) to 1, using the{' '}
        <a href={PANGOLIN_DATA_URL} target="_blank" rel="noreferrer">precomputed scores</a> for all SNVs in
        protein-coding genes.
      </p>
      <p>
        A coding variant can look harmless at the protein level and still disrupt splicing, especially near an exon
        edge. Genes can overlap, so each gene has its own score. Pangolin publishes no categories. ProtVar calls a
        gain or loss significant when the changed splice site is within 2 nucleotides of the variant and the score
        is over 0.2, or within 8 nucleotides and over 0.8, and labels it "Splice gain predicted", "Splice loss
        predicted", or "Splice site change predicted" when both are significant. The label describes a predicted
        splicing change, not whether the variant is pathogenic.
      </p>
      <LegendCategories attrs={PANGOLIN_SCORE_ATTR} stdColor={stdColor} />

      <h3 id="predictions:esm">ESM-1b</h3>
      <p>
        Evolutionary Scale Modeling (<a href={PUBMED_URL + "33876751"} target="_blank" rel="noreferrer">PubMed 33876751</a>).
        A deep contextual language model built across a diverse range of species.
        Scores range from −25 (most deleterious) to 0 (least deleterious).
      </p>
      <LegendCategories attrs={ESM_SCORE_ATTR} stdColor={stdColor} />

      <h3 id="predictions:popeve">PopEVE</h3>
      <p>
        Population-based EVE score integrating evolutionary and population genetics signals. Scores
        are negative; more negative values indicate greater predicted deleteriousness. popEVE scores
        are given per RefSeq protein; ProtVar shows one per UniProt accession, from its MANE Select
        RefSeq when that has a score, otherwise from its lowest RefSeq accession.
      </p>
      <LegendCategories attrs={POPEVE_SCORE_ATTR} stdColor={stdColor} />

      <h2 id="predictions:structure">Structure-based Annotations</h2>
      <p>
        Annotations and predictions derived from the AlphaFold2 structural model — starting with the
        model itself and the per-residue and contextual analyses built on top of it.
      </p>

      <h3 id="predictions:alphafold">AlphaFold</h3>
      <AlphaFoldHelpContent />

      <h3 id="predictions:foldx">FoldX — Stability Change (ΔΔG)</h3>
      <p>
        The predicted free energy change in the protein when the reference amino acid is replaced with
        the variant, calculated using FoldX v5.0 on the AlphaFold2 structure
        (<a href={PUBMED_URL + "15980494"} target="_blank" rel="noreferrer">PubMed 15980494</a>).
      </p>
      <LegendCategories attrs={FOLDX_SCORE_ATTR} stdColor={stdColor} />

      <h3 id="predictions:m3d">Missense3D</h3>
      <p>
        Structural annotation of missense variant consequences. Missense3D classifies variants as
        <em> damaging</em> or <em>non-damaging</em> based on structural features of the AlphaFold2 model,
        such as changes to buried residues, secondary structure disruption, or clashes.
      </p>
      <LegendCategories attrs={M3D_SCORE_ATTR} stdColor={stdColor} />

      <h3 id="predictions:pockets">Pockets Containing the Variant</h3>
      <p>
        Predicted protein pockets containing the variant position and other amino acids involved in
        the pocket, with prediction confidence
        (<a href={PUBMED_URL + "38854010"} target="_blank" rel="noreferrer">PubMed 38854010</a>).
      </p>
      <ul>
        <li><strong>Pocket confidence:</strong> Filter pockets containing the variant according to confidence that the pocket exists.
          <LegendCategories attrs={POCKET_CONFIDENCE_BANDS} />
        </li>
        <li><strong>Combined score:</strong> Used to measure the confidence level of the pocket prediction.</li>
        <li><strong>Pocket pLDDT mean:</strong> The mean per-residue model confidence for the amino acids predicted to form the pocket from AlphaFold.</li>
        <li><strong>Buriedness:</strong> Ranges from 0 to 1 where 0 is entirely exposed to solvent and 1 is completely buried.</li>
        <li><strong>Radius of gyration:</strong> A measure of pocket compactness.</li>
        <li><strong>Residues:</strong> The amino acids predicted to compose the pocket.</li>
      </ul>

      <h3 id="predictions:interfaces">Protein–Protein Interfaces Containing the Variant</h3>
      <p>
        Predicted protein–protein interfaces containing the variant position with information about
        the quality of the interface and the proteins involved
        (<a href={PUBMED_URL + "36690744"} target="_blank" rel="noreferrer">PubMed 36690744</a>,{' '}
        <a href={PUBMED_URL + "38854010"} target="_blank" rel="noreferrer">PubMed 38854010</a>).
      </p>
      <ul>
        <li><strong>pDockQ:</strong> Interface confidence score based on the pLDDT model confidence and the number of residues at the interface.
          <LegendCategories attrs={INTERACTION_CONFIDENCE_BANDS} />
        </li>
      </ul>

      <p className="help-see-also">
        See also: <Link to={`${HELP}#protvar-links`}>ProtVar Links</Link> for sharing or deep-linking to a specific result view.
      </p>
    </div>
  );
};
