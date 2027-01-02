export type Due = {
  id: number;
  turfName: string;
  playedAt: string;
  fee: number;
};

export type PlayerDues = {
  playerId: number;
  name: string;
  owed: number;
  dues: Due[];
};

export type DuesSummary = {
  total: number;
  players: PlayerDues[];
};