export type SkillLevel = 'High' | 'Medium' | 'Low';

export type Player = {
  name: string;
  team: 'A' | 'B' | 'C';
  skill: SkillLevel;
};
