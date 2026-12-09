import React, { CSSProperties, useContext } from 'react';
import { AppContext } from '../../../App';
import { AmScore, ConservScore, EsmScore, M3dPred, Pangolin, PopEveScore } from '../../../../types/MappingResponse';
import { Foldx } from '../../../../types/Prediction';
import { aminoAcid3to1Letter } from '../../../../utills/Util';
import { STD_BENIGN_COLOR, STD_COLOR_GRADIENT, STD_PATHOGENIC_COLOR } from './PredictionConstants';
import { AM_SCORE_ATTR } from './AlphaMissensePred';
import { caddScoreAttr } from './CaddScorePred';
import { ESM_COLOR_GRADIENT, ESM_MAX_SCORE, ESM_SCORE_ATTR } from './EsmPred';
import { getPopEveClass, getPopEveColor, POPEVE_SCORE_ATTR } from './PopEvePred';
import { aviScoreAttr, genomeWideRank } from './AviScorePred';
import { pangolinAttr, pangolinDetail } from './PangolinPred';
import { CONSERV_COLOUR_GRADIENT, conservScoreAttr } from './ConservPred';

// Prediction strips: one track per score, on the tool's own scale.
// Pathogenicity predictors are stretched piecewise so every tool's benign and pathogenic cut-offs sit in the
// same two columns (ZONES); a dot left of the first line is that tool's benign call, right of the second its
// pathogenic call. Other evidence (rank, splicing, conservation, structure) is not a call: plain linear tracks.

type Call = 'benign' | 'uncertain' | 'pathogenic';
const ZONES = [0, 0.4, 0.6, 1];   // benign | uncertain | pathogenic, as fractions of the track

/** Position of v on a track whose four stops (raw units, either direction) map onto ZONES. */
function zonePos(v: number, stops: number[]): number {
  for (let i = 0; i < 3; i++) {
    const [a, b] = [stops[i], stops[i + 1]];
    const inSeg = a < b ? v < b : v > b;
    if (inSeg || i === 2) {
      const f = Math.min(Math.max((v - a) / (b - a), 0), 1);
      return ZONES[i] + f * (ZONES[i + 1] - ZONES[i]);
    }
  }
  return 0;
}

const linPos = (v: number, lo: number, hi: number) => Math.min(Math.max((v - lo) / (hi - lo), 0), 1);
const callOf = (pos: number): Call => (pos < ZONES[1] ? 'benign' : pos < ZONES[2] ? 'uncertain' : 'pathogenic');

type Row = {
  key: string;
  name: string;
  pos?: number;       // 0..1 along the track; undefined = not available
  value?: string;     // formatted raw score
  color?: string;     // band colour of the dot
  text?: string;      // the tool's own category
  call?: Call;
  ticks?: number[];   // reference marks on a plain track (0..1)
  split?: boolean;    // a yes/no call: track halved benign | pathogenic, the dot in its half
  cutoffs?: string;   // the tool's cut-offs, for the hover text
};

interface Props {
  conservScore?: ConservScore;
  amScore?: AmScore;
  caddScore?: string;
  aviScore?: string;
  pangolin?: Pangolin;
  esmScore?: EsmScore;
  popEveScore?: PopEveScore;
  foldxs?: Foldx[];
  variantAA?: string;
  m3dPred?: M3dPred;
}

export const PredictionStrips: React.FC<Props> = (p) => {
  const { stdColor } = useContext(AppContext);

  // --- pathogenicity predictors (always listed, so a missing score is explicit) ---
  const am: Row = { key: 'am', name: 'AlphaMissense', cutoffs: 'benign < 0.34 · pathogenic > 0.564' };
  if (p.amScore) {
    const attr = AM_SCORE_ATTR[p.amScore.amClass];
    am.pos = zonePos(p.amScore.amPathogenicity, [0, 0.34, 0.564, 1]);
    am.value = p.amScore.amPathogenicity.toFixed(2);
    am.color = stdColor ? attr?.stdColor : attr?.color;
    am.text = attr?.text ?? p.amScore.amClass.toLowerCase();
    am.call = ({ BENIGN: 'benign', AMBIGUOUS: 'uncertain', PATHOGENIC: 'pathogenic' } as const)[p.amScore.amClass as 'BENIGN'] ?? callOf(am.pos);
  }

  const cadd: Row = { key: 'cadd', name: 'CADD', cutoffs: 'likely benign < 15 · deleterious ≥ 20' };
  const caddNum = p.caddScore && p.caddScore !== '-' ? parseFloat(p.caddScore) : NaN;
  if (!isNaN(caddNum)) {
    const attr = caddScoreAttr(p.caddScore);
    cadd.pos = zonePos(caddNum, [0, 15, 20, 50]);
    cadd.value = caddNum.toFixed(1);
    cadd.color = stdColor ? attr?.stdColor : attr?.color;
    cadd.text = attr?.text;
    cadd.call = callOf(cadd.pos);
  }

  const esm: Row = { key: 'esm', name: 'ESM-1b', cutoffs: 'benign > −5 · pathogenic < −10' };
  if (p.esmScore) {
    const s = p.esmScore.score;
    const attr = s >= -5 ? ESM_SCORE_ATTR[0] : s >= -10 ? ESM_SCORE_ATTR[1] : ESM_SCORE_ATTR[2];
    esm.pos = zonePos(s, [0, -5, -10, ESM_MAX_SCORE]);
    esm.value = s.toFixed(2);
    esm.color = stdColor ? attr.stdColor : ESM_COLOR_GRADIENT.rgbAt(Math.min(s / ESM_MAX_SCORE, 1)).toHexString();
    esm.text = attr.text;
    esm.call = callOf(esm.pos);
  }

  const popeve: Row = { key: 'popeve', name: 'popEVE', cutoffs: 'unlikely deleterious > −4.62 · severe < −5.06' };
  if (p.popEveScore) {
    const s = p.popEveScore.popeve;
    const cls = getPopEveClass(s);
    popeve.pos = zonePos(s, [-0.9, -4.617, -5.056, -7.2]);
    popeve.value = s.toFixed(2);
    popeve.color = stdColor ? POPEVE_SCORE_ATTR[cls].stdColor : getPopEveColor(s);
    popeve.text = POPEVE_SCORE_ATTR[cls].text + (p.popEveScore.gapFreq > 0.5 ? ' (low confidence)' : '');
    popeve.call = (['benign', 'uncertain', 'pathogenic'] as const)[cls];
  }

  const predictors = [am, cadd, esm, popeve];
  const scored = predictors.filter(r => r.call);
  const count = (c: Call) => scored.filter(r => r.call === c).length;

  // --- other evidence (listed only when present; not counted as calls) ---
  const other: Row[] = [];
  const avi = p.aviScore != null ? parseFloat(p.aviScore) : NaN;
  if (!isNaN(avi)) {
    const attr = aviScoreAttr(avi);
    other.push({ key: 'avi', name: 'AVI (rank)', pos: linPos(avi, 0, 40), value: avi.toFixed(1),
      color: stdColor ? attr.stdColor : attr.color, text: attr.text, ticks: [0.25, 0.5, 0.75],
      cutoffs: `${genomeWideRank(avi)}; marks at 10 / 20 / 30 = top 10% / 1% / 0.1%` });
  }
  if (p.pangolin) {
    const attr = pangolinAttr(p.pangolin);
    other.push({ key: 'pangolin', name: 'Pangolin (splicing)', pos: linPos(p.pangolin.score, 0, 1),
      value: p.pangolin.score.toFixed(2), color: stdColor ? attr.stdColor : attr.color, text: attr.text,
      cutoffs: pangolinDetail(p.pangolin) ?? 'no change predicted' });
  }
  if (p.conservScore) {
    const s = p.conservScore.score;
    other.push({ key: 'conserv', name: 'Conservation', pos: linPos(s, 0, 1), value: s.toFixed(2),
      color: (stdColor ? STD_COLOR_GRADIENT : CONSERV_COLOUR_GRADIENT).rgbAt(s).toHexString(),
      text: conservScoreAttr(s).text + ' conservation', cutoffs: '0 = not conserved · 1 = fully conserved' });
  }
  const v1 = p.variantAA ? aminoAcid3to1Letter(p.variantAA) : undefined;
  const fx = p.foldxs?.length ? (v1 ? p.foldxs.find(f => f.mutatedType.toLowerCase() === v1) : p.foldxs[0]) : undefined;
  if (fx) {
    const bad = fx.foldxDdg >= 2;
    other.push({ key: 'foldx', name: 'FoldX ΔΔG', pos: linPos(fx.foldxDdg, -2, 8), value: fx.foldxDdg.toFixed(2),
      color: bad ? STD_PATHOGENIC_COLOR : STD_BENIGN_COLOR, text: bad ? 'likely destabilising' : 'unlikely destabilising',
      ticks: [linPos(2, -2, 8)], cutoffs: 'kcal/mol; mark at 2 = destabilising' });
  }
  if (p.m3dPred) {
    const bad = p.m3dPred.prediction.toUpperCase() === 'DAMAGING';
    other.push({ key: 'm3d', name: 'Missense3D', pos: bad ? 0.75 : 0.25, split: true,
      color: bad ? STD_PATHOGENIC_COLOR : STD_BENIGN_COLOR, text: p.m3dPred.prediction.toLowerCase(),
      cutoffs: 'a neutral or damaging call, no score' });
  }

  const summary = scored.length === 0 ? 'No pathogenicity predictor has a score for this variant'
    : [`${count('pathogenic')} of ${scored.length} predictors call pathogenic`,
       count('uncertain') ? `${count('uncertain')} uncertain` : '',
       count('benign') ? `${count('benign')} benign` : ''].filter(Boolean).join(' · ');

  return (
    <div className="prediction-strips">
      <p className="strips-summary">
        <strong>{summary}</strong>
        {scored.length < predictors.length && <span> ({predictors.length - scored.length} not available)</span>}
      </p>

      <div className="strips-grid">
        <div className="strips-row strips-head strips-head--wide">
          <span>Pathogenicity predictors</span>
        </div>
        <div className="strips-row strips-head">
          <span /><span className="strips-zone-labels"><span>← benign</span><span>pathogenic →</span></span><span /><span />
        </div>
        {predictors.map(r => <StripRow key={r.key} row={r} zoned />)}

        {other.length > 0 && <>
          <div className="strips-row strips-head strips-head--wide">
            <span>Other evidence <small>(not a pathogenicity call)</small></span>
          </div>
          {other.map(r => <StripRow key={r.key} row={r} />)}
        </>}
      </div>

      <p className="strips-note">
        Each track uses its tool's own scale. Predictor tracks are stretched so their benign and pathogenic
        cut-offs line up; hover a row for the cut-offs.
      </p>
    </div>
  );
};

function StripRow({ row, zoned }: { row: Row; zoned?: boolean }) {
  const has = row.pos !== undefined;
  return (
    <div className={`strips-row${row.text ? '' : ' strips-row--na'}`}
         title={row.cutoffs ? `${row.name}: ${row.cutoffs}` : undefined}>
      <span className="strips-name">{row.name}</span>
      <span className={`strips-track${zoned ? ' strips-track--zoned' : ''}${row.split ? ' strips-track--split' : ''}${has ? '' : ' strips-track--none'}`}>
        {row.ticks?.map(t => <i key={t} className="strips-tick" aria-hidden="true" style={{ left: `${t * 100}%` }} />)}
        {has && <i className="strips-dot" aria-hidden="true" style={{ left: `clamp(6px, ${row.pos! * 100}%, calc(100% - 6px))`, '--score-bg': row.color } as CSSProperties} />}
        {!has && !row.text && <span className="strips-na">not available</span>}
      </span>
      <span className="strips-value">{row.value ?? ''}</span>
      <span className="strips-text">{row.text ?? ''}</span>
    </div>
  );
}

export default PredictionStrips;
