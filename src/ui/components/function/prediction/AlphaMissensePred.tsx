import {AmScore} from "../../../../types/MappingResponse";
import {PredictionCategory} from "./Prediction";
import Spaces from "../../../elements/Spaces";
import {PRECISION, STD_BENIGN_COLOR, STD_PATHOGENIC_COLOR, STD_UNCERTAIN_COLOR} from "./PredictionConstants";
import { CopyLink } from '../../common/CopyLink';
import React from "react";
import { Icon } from '../../../elements/Icon';
import { ScoreDot } from "../../../elements/Score";

export const AM_SCORE_ATTR: {[key: string]: PredictionCategory} = {
  BENIGN: { color: '#3853a4', stdColor: STD_BENIGN_COLOR, text: 'benign' },
  AMBIGUOUS: { color: '#a8a9ad', stdColor: STD_UNCERTAIN_COLOR, text: 'ambiguous' },
  PATHOGENIC: { color: '#ed1e24', stdColor: STD_PATHOGENIC_COLOR, text: 'pathogenic' }
}

export const AlphaMissensePred = (props: { am?: AmScore, stdColor: boolean }) => {
  if (props.am) {
    return <div className="prediction-row">
      <div>AlphaMissense</div>
      <div>{formatAMScore(props.am)}</div>
      <AlphaMissensePredIcon {...props} />
      <CopyLink predictionType="alphamissense" />
    </div>
  }
  return <></>
}

export function formatAMScore(amScore?: AmScore) {
  return amScore ? amScore.amPathogenicity.toFixed(PRECISION) : "";
}

function AlphaMissensePredIcon(props: { am?: AmScore, stdColor: boolean }) {
  if (props.am) {
    let cls = props.am.amClass as keyof PredictionCategory
    return <div>
      <ScoreDot color={(props.stdColor ? AM_SCORE_ATTR[cls].stdColor : AM_SCORE_ATTR[cls].color)} />
      <Spaces/>{AM_SCORE_ATTR[cls].text}
    </div>
  }
  return <></>
}

export function amScoreAttr(amClass?: string) {
  if (amClass === undefined || amClass === null || !(amClass in AM_SCORE_ATTR)) {
    return null;
  }
  return AM_SCORE_ATTR[amClass]
}