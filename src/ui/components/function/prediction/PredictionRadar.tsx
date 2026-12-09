import React, { useState } from 'react';
import { AmScore, EsmScore, M3dPred, Pangolin, PopEveScore } from '../../../../types/MappingResponse';
import { Foldx } from '../../../../types/Prediction';
import { POPEVE_MIN, POPEVE_MAX, POPEVE_SCORE_ATTR, getPopEveClass } from './PopEvePred';
import { AM_SCORE_ATTR } from './AlphaMissensePred';
import { caddScoreAttr } from './CaddScorePred';
import { aviScoreAttr, genomeWideRank } from './AviScorePred';
import { pangolinAttr, pangolinDetail, PANGOLIN_SCORE_ATTR } from './PangolinPred';
import { STD_COLOR_GRADIENT } from './PredictionConstants';
import { ESM_SCORE_ATTR } from './EsmPred';
import { aminoAcid3to1Letter } from '../../../../utills/Util';
import { RadarChart } from '../../../elements/RadarChart';

interface PredictionRadarProps {
  amScore?: AmScore;
  caddScore?: string;
  aviScore?: string;
  pangolin?: Pangolin;
  esmScore?: EsmScore;
  popEveScore?: PopEveScore;
  foldxs?: Array<Foldx>;
  variantAA?: string;
  m3dPred?: M3dPred;
  size?: number;
}

const CAPTIONS: Record<string, string> = {
  am:      'AlphaMissense',
  cadd:    'CADD',
  esm:     'ESM-1b',
  popeve:  'PopEVE',
  foldx:   'FoldX',
  m3d:     'Missense3D',
  avi:     'AVI',
  pangolin: 'Pangolin',
};

// --- normalisation (0 = centre, 1 = edge) ---
// Each tool is stretched in two linear pieces so that its pathogenic cut-off sits on the middle ring (0.5):
// inside the ring = below the tool's cut-off, outside = at or above it.

const CUT = 0.5;

/** min → 0, cut → CUT, max → 1 (raw units, either direction), clamped. */
function twoPiece(v: number, min: number, cut: number, max: number): number {
  const f = (a: number, b: number) => Math.min(Math.max((v - a) / (b - a), 0), 1);
  return (cut > min ? v < cut : v > cut) ? f(min, cut) * CUT : CUT + f(cut, max) * (1 - CUT);
}

function normAm(am?: AmScore): number | undefined {
  return am ? twoPiece(am.amPathogenicity, 0, 0.564, 1) : undefined;
}

function normCadd(cadd?: string): number | undefined {
  if (!cadd || cadd === '-') return undefined;
  const v = parseFloat(cadd);
  return isNaN(v) ? undefined : twoPiece(v, 0, 20, 50);
}

function normEsm(esm?: EsmScore): number | undefined {
  return esm ? twoPiece(esm.score, 0, -10, -25) : undefined;
}

function normPopEve(popeve?: PopEveScore): number | undefined {
  return popeve ? twoPiece(popeve.popeve, POPEVE_MAX, -5.056, POPEVE_MIN) : undefined;
}

function foldxMatch(foldxs?: Array<Foldx>, variantAA?: string): Foldx | undefined {
  if (!foldxs || foldxs.length === 0) return undefined;
  const v1 = variantAA ? aminoAcid3to1Letter(variantAA) : undefined;
  return v1 ? foldxs.find(fx => fx.mutatedType.toLowerCase() === v1) : foldxs[0];
}

function normFoldx(foldxs?: Array<Foldx>, variantAA?: string): number | undefined {
  const m = foldxMatch(foldxs, variantAA);
  return m ? twoPiece(m.foldxDdg, 0, 2, 8) : undefined;
}

// AVI is a genome-wide rank, not a call: 20 (top 1%, CADD's breakpoint too) is put on the ring
function normAvi(avi?: string): number | undefined {
  const v = avi != null ? parseFloat(avi) : NaN;
  return isNaN(v) ? undefined : twoPiece(v, 0, 20, 40);
}

// Pangolin: outside the ring when the BE flags a significant splice change, inside when not; distance = score
function normPangolin(p?: Pangolin): number | undefined {
  if (!p) return undefined;
  const significant = pangolinAttr(p) !== PANGOLIN_SCORE_ATTR[0];
  return significant ? CUT + p.score * (1 - CUT) : p.score * CUT;
}

// binary: damaging outside the ring, non-damaging inside it
function normM3d(m3dPred?: M3dPred): number | undefined {
  if (!m3dPred) return undefined;
  return m3dPred.prediction.toUpperCase() === 'DAMAGING' ? 1 : 0.25;
}

// --- component ---

export const PredictionRadar: React.FC<PredictionRadarProps> = ({
  amScore, caddScore, aviScore, pangolin, esmScore, popEveScore, foldxs, variantAA, m3dPred, size = 200,
}) => {
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);

  const scores: Record<string, number | undefined> = {
    am:      normAm(amScore),
    cadd:    normCadd(caddScore),
    esm:     normEsm(esmScore),
    popeve:  normPopEve(popEveScore),
    foldx:   normFoldx(foldxs, variantAA),
    m3d:     normM3d(m3dPred),
    avi:     normAvi(aviScore),
    pangolin: normPangolin(pangolin),
  };

  const availableCount = Object.values(scores).filter(v => v !== undefined).length;
  if (availableCount === 0) return null;

  const totalAxes = Object.keys(scores).length;

  const fx = foldxMatch(foldxs, variantAA);

  const tooltipValues: Record<string, string> = {};
  if (amScore) {
    const label = AM_SCORE_ATTR[amScore.amClass]?.text ?? amScore.amClass.toLowerCase();
    tooltipValues['am'] = `${amScore.amPathogenicity.toFixed(2)} · ${label}`;
  }
  if (caddScore && caddScore !== '-') {
    const label = caddScoreAttr(caddScore)?.text ?? '';
    tooltipValues['cadd'] = `${parseFloat(caddScore).toFixed(1)}${label ? ` · ${label}` : ''}`;
  }
  if (esmScore) {
    const label = esmScore.score >= -5 ? ESM_SCORE_ATTR[0].text : esmScore.score >= -10 ? ESM_SCORE_ATTR[1].text : ESM_SCORE_ATTR[2].text;
    tooltipValues['esm'] = `${esmScore.score.toFixed(1)} · ${label}`;
  }
  if (popEveScore) {
    const label = POPEVE_SCORE_ATTR[getPopEveClass(popEveScore.popeve)].text;
    tooltipValues['popeve'] = `${popEveScore.popeve.toFixed(2)} · ${label}`;
  }
  if (fx) {
    const label = fx.foldxDdg >= 2 ? 'destabilising' : 'stabilising';
    tooltipValues['foldx'] = `${fx.foldxDdg.toFixed(2)} kcal/mol · ${label}`;
  }
  if (m3dPred) tooltipValues['m3d'] = m3dPred.prediction.toLowerCase();
  const avi = aviScore != null ? parseFloat(aviScore) : NaN;
  if (!isNaN(avi)) tooltipValues['avi'] = `${avi.toFixed(1)} · ${aviScoreAttr(avi).text} (${genomeWideRank(avi)})`;
  if (pangolin) tooltipValues['pangolin'] = `${pangolin.score.toFixed(2)} · ${pangolinAttr(pangolin).text}`
    + (pangolinDetail(pangolin) ? ` (${pangolinDetail(pangolin)})` : '');

  // fill colour: the average position of the available scores (0 = centre, 0.5 = ring, 1 = edge) on the
  // benign → pathogenic scale, so mostly-inside reads blue, mostly-outside red and a mixed picture grey
  const present = Object.values(scores).filter((v): v is number => v !== undefined);
  const mean = present.reduce((a, b) => a + b, 0) / present.length;
  const fill = STD_COLOR_GRADIENT.rgbAt(mean).toHexString();

  const axes = Object.keys(CAPTIONS).map(key => ({
    key, label: CAPTIONS[key], value: scores[key],
    title: `${CAPTIONS[key]}: ${tooltipValues[key] ?? 'not available'}`,
  }));

  return (
    <div className="prediction-radar">
      <RadarChart axes={axes} color={fill} size={size} active={hoveredKey} onActive={setHoveredKey}
                  threshold={{ at: CUT, label: 'pathogenic cut-off' }} />
      <div className="radar-tooltip" aria-live="polite">
        {hoveredKey
          ? <><strong>{CAPTIONS[hoveredKey]}</strong>: {tooltipValues[hoveredKey] ?? 'N/A'}</>
          : <>Red dashed ring: each tool’s pathogenic cut-off{availableCount < totalAxes && <><br />Dashed axis: score not available</>}</>
        }
      </div>
      <div className="radar-color-scale" title="Fill colour: where the scores sit on average, relative to the cut-off ring">
        <span className="radar-scale-label">inside the ring</span>
        <div className="radar-scale-bar" />
        <span className="radar-scale-label">outside</span>
      </div>
    </div>
  );
};
