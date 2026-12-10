export type Region = "Pacific" | "Americas" | "EMEA" | "CN";

export type EventCategory = "Champions" | "Masters" | "Regional";

export type PlayerRole =
  | "Duelist"
  | "Initiator"
  | "Controller"
  | "Sentinel"
  | "Flex"
  | "IGL";

export interface TeamAlias {
  name: string;
  tag: string;
  period: string;
}

export interface Team {
  id: string;
  name: string;
  tag: string;
  region: Region;
  country: string;
  foundedYear: number;
  orgFoundedYear?: number;
  logoColor: string;
  accentColor: string;
  isVct2027: boolean;
  isVct2027Partner?: boolean;
  kickoffStatus?: "Kickoff 2027" | "Cup 1 Qualifier" | "Legacy";
  aliases: TeamAlias[];
  socials?: PlayerSocials;
  description?: string;
}

export interface PlayerTeamHistory {
  teamId: string | null;
  teamName: string;
  startDate: string;
  endDate: string | null;
}

export interface PlayerSocials {
  x?: string;
  twitch?: string;
  youtube?: string;
  instagram?: string;
}

export interface Player {
  id: string;
  ign: string;
  realName: string;
  birthDate: string; // YYYY-MM-DD
  country: string; // ISO 2-letter code
  countryName: string;
  region: Region;
  currentTeamId: string | null;
  role: PlayerRole;
  isIgl?: boolean;
  photoUrl?: string;
  socials?: PlayerSocials;
  teamHistory: PlayerTeamHistory[];
}

export interface Coach {
  id: string;
  ign: string;
  realName?: string;
  birthDate?: string; // YYYY-MM-DD
  country: string;
  role: "Head Coach" | "Assistant Coach";
  teamId: string;
}

export interface VctEvent {
  id: string;
  name: string;
  year: number;
  category: EventCategory;
  region: Region | "International";
  location?: string;
}

export interface Participation {
  id: string;
  teamId: string;
  eventId: string;
  placementRank: number;
  placementLabel: string;
  rosterPlayerIds: string[];
}
