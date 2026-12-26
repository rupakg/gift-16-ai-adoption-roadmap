export type Answers = Record<string, string>;

export type Phase = { range: string; title: string; goal: string; actions: string[]; checkLabel: string; checks: string[] };

export type Roadmap = {
  pace: string;
  first: string;
  dataLine: string;
  basis: { label: string; value: string }[];
  phases: Phase[];
};
