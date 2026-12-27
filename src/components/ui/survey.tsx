"use client";

import {
  SurveyBase,
  type SurveyAnswer,
  type SurveyAnswers,
  type SurveyBaseProps,
  type SurveyQuestion,
} from "./parts/survey-base";

export type { SurveyAnswer, SurveyAnswers, SurveyQuestion };
export type SurveyProps = SurveyBaseProps;

export function Survey(props: SurveyProps) {
  return <SurveyBase {...props} />;
}
