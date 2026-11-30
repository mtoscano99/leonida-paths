export type Character = "jason" | "lucia" | "both";
export type Status = "draft" | "pending" | "approved" | "rejected";
export type Confidence = "confirmed" | "community" | "unverified";
export type DecisionKind = "dialogue" | "action" | "approach" | "timed" | "hidden";
export type FlagKind = "score" | "boolean";
export type CondOp = ">=" | "<=" | "=" | ">" | "<";

export interface Chapter extends Sourced {
  id: number;
  number: number;
  slug: string;
  titlePt: string; titleEn: string;
  summaryPt?: string; summaryEn?: string;
}

export interface Sourced { sources?: string[] }

export interface Mission extends Sourced {
  id: string;
  chapterId: number;
  orderIndex: number;
  slug: string;
  titlePt: string; titleEn: string;
  summaryPt?: string; summaryEn?: string;
  character: Character;
  giver?: string;
  location?: string;
  isOptional: boolean;
  confidence: Confidence;
}

export interface Flag {
  key: string;
  labelPt: string; labelEn: string;
  kind: FlagKind;
  min: number; max: number; def: number;
}

export interface Decision extends Sourced {
  id: string;
  missionId: string;
  orderIndex: number;
  promptPt: string; promptEn: string;
  kind: DecisionKind;
  impact: number; // 1..5 estrelas
  confidence: Confidence;
}

export interface OptionEffect { flagKey: string; delta: number }
export interface OptionUnlock { missionId: string; effect: "unlocks" | "locks" | "alters"; notePt?: string; noteEn?: string }

export interface ChoiceOption extends Sourced {
  id: string;
  decisionId: string;
  labelPt: string; labelEn: string;
  consequencePt?: string; consequenceEn?: string;
  longTermPt?: string; longTermEn?: string;
  videoUrl?: string;
  pickRate?: number;
  confidence: Confidence;
  effects: OptionEffect[];
  unlocks: OptionUnlock[];
}

export interface Ending extends Sourced {
  id: string;
  slug: string;
  titlePt: string; titleEn: string;
  descriptionPt?: string; descriptionEn?: string;
  priority: number;
  isCanon: boolean;
  rarity?: number;
  confidence: Confidence;
  conditions: { flagKey: string; op: CondOp; value: number }[];
}

export interface Campaign {
  chapters: Chapter[];
  missions: Mission[];
  flags: Flag[];
  decisions: Decision[];
  options: ChoiceOption[];
  endings: Ending[];
}
