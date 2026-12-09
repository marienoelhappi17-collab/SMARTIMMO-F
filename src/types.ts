export type Role = "BAILLEUR" | "LOCATAIRE";

export interface User {
  id: string;
  nom: string;
  email: string;
  telephone: string;
  role: Role;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface LoginData {
  accessToken: string;
  refreshToken: string;
  user: User;
}

export interface FieldError {
  path: string;
  message: string;
}

export const ROLE_LABELS: Record<Role, string> = {
  BAILLEUR: "Bailleur",
  LOCATAIRE: "Locataire",
};

export interface Building {
  id: string;
  nom: string;
  ville: string;
  quartier: string;
  nbLogements: number;
  nbOccupes: number;
  tauxOccupation: number;
}

export type UnitStatus = "LIBRE" | "OCCUPE" | "TRAVAUX";

export interface Unit {
  id: string;
  libelle: string;
  type: string;
  loyer: number;
  statut: UnitStatus;
  leases: { id: string; loyer: number; tenant: { id: string; nom: string } }[];
}

export interface BuildingDetail extends Building {
  units: Unit[];
}
export interface Unit {
  id: string;
  libelle: string;
  type: string;
  loyer: number;
  statut: UnitStatus;
  leases: { id: string; loyer: number; tenant: { id: string; nom: string } }[];
}

export interface BuildingDetail extends Building {
  units: Unit[];
}