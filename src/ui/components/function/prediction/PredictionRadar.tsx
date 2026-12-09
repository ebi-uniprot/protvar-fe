import React, { useState } from 'react';
import { AmScore, ConservScore, EsmScore, M3dPred, PopEveScore } from '../../../../types/MappingResponse';
import { Foldx } from '../../../../types/Prediction';
import { POPEVE_MIN, POPEVE_MAX, POPEVE_SCORE_ATTR, getPopEveClass } from './PopEvePred';
import { AM_SCORE_ATTR } from './AlphaMissensePred';
import { caddScoreAttr } from './CaddScorePred';
import { conservScoreAttr } from './ConservPred';
import { ESM_SCORE_ATTR } from './EsmPred';
import { aminoAcid3to1Letter } from '../../../../utills/Util';
import { RadarChart } from '../../../elements/RadarChart';

interface PredictionRadarProps {
  conservScore?: ConservScore;
  amScore?: AmScore;
  caddScore?: string;
  esmScore?: EsmScore;
  popEveScore?: PopEveScore;
  foldxs?: Array<Foldx>;
  variantAA?: string;
  m3dPred?: M3dPred;
  size?: number;
}

const CAPTIONS: Record<string, string> = {
  conserv: 'Conservation',
  am:      'AlphaMissense',
  cadd:    'CADD',
  esm:     'ESM-1b',
  popeve:  'PopEVE',
  foldx:   'FoldX',
  m3d:     'Missense3D',
};

// --- normalisation (0 = centre, 1 = edge) ---
// Each tool is stretched in two linear pieces so that its pathogenic cut-off sits on the middle ring (0.5):
// inside the ring = below the tool's cut-off, outside = at or above it. Conservation has no cut-off: raw 0..1.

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

// binary: damaging outside the ring, non-damaging inside it
function normM3d(m3dPred?: M3dPred): number | undefined {
  if (!m3dPred) return undefined;
  return m3dPred.prediction.toUpperCase() === 'DAMAGING' ? 1 : 0.25;
}

// --- component ---

export const PredictionRadar: React.FC<PredictionRadarProps> = ({
  conservScore, amScore, caddScore, esmScore, popEveScore, foldxs, variantAA, m3dPred, size = 200,
}) => {
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);

  const scores: Record<string, number | undefined> = {
    conserv: conservScore?.score,
    am:      normAm(amScore),
    cadd:    normCadd(caddScore),
    esm:     normEsm(esmScore),
    popeve:  normPopEve(popEveScore),
    foldx:   normFoldx(foldxs, variantAA),
    m3d:     normM3d(m3dPred),
  };

  const availableCount = Object.values(scores).filter(v => v !== undefined).length;
  if (availableCount === 0) return null;

  const totalAxes = Object.keys(scores).length;

  const fx = foldxMatch(foldxs, variantAA);

  const tooltipValues: Record<string, string> = {};
  if (conservScore) {
    const label = conservScoreAttr(conservScore.score)?.text ?? '';
    tooltipValues['conserv'] = `${conservScore.score.toFixed(2)} · ${label}`;
  }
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

  const axes = Object.keys(CAPTIONS).map(key => ({
    key, label: CAPTIONS[key], value: scores[key],
    title: `${CAPTIONS[key]}: ${tooltipValues[key] ?? 'not available'}`,
  }));

  return (
    <div className="prediction-radar">
      <RadarChart axes={axes} color="var(--color-brand)" size={size} active={hoveredKey} onActive={setHoveredKey}
                  threshold={{ at: CUT, label: 'pathogenic cut-off' }} />
      <div className="radar-tooltip" aria-live="polite">
        {hoveredKey
          ? <><strong>{CAPTIONS[hoveredKey]}</strong>: {tooltipValues[hoveredKey] ?? 'N/A'}</>
          : (availableCount < totalAxes ? 'Dashed axis: score not available' : ' ')
        }
      </div>
    </div>
  );
};
