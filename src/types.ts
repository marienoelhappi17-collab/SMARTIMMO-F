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

export type StatutCompte = "AUCUN" | "INVITE" | "ACTIF";

export interface Tenant {
  id: string;
  nom: string;
  telephone: string;
  email: string | null;
  cni: string | null;
  statutCompte: StatutCompte;
  leases: {
    id: string;
    loyer: number;
    unit: { libelle: string; building: { nom: string } };
  }[];
}

export interface LeaseHistory {
  id: string;
  statut: "ACTIF" | "TERMINE" | "RESILIE";
  loyer: number;
  dateDebut: string;
  dateFin: string | null;
  unit: { libelle: string; building: { nom: string } };
}

export interface TenantFile {
  id: string;
  nom: string;
  telephone: string;
  email: string | null;
  cni: string | null;
  statutCompte: StatutCompte;
  leases: LeaseHistory[];
}

export type InvoiceStatus = "IMPAYEE" | "PARTIELLE" | "PAYEE" | "ANNULEE";

export interface InvoiceRow {
  id: string;
  type: string;
  periode: string;
  montant: number;
  montantPaye: number;
  echeance: string;
  statut: InvoiceStatus;
  lease: {
    id: string;
    unit: { libelle: string; building: { nom: string } };
    tenant: { id: string; nom: string };
  };
}

export interface InvoiceList {
  invoices: InvoiceRow[];
  attendu: number;
  encaisse: number;
}

export interface PaymentRow {
  id: string;
  montant: number;
  mode: string;
  reference: string | null;
  payeLe: string;
}

export interface SituationInvoice {
  id: string;
  type: string;
  periode: string;
  montant: number;
  montantPaye: number;
  echeance: string;
  statut: InvoiceStatus;
  payments: PaymentRow[];
  lease: { unit: { libelle: string } };
}

export interface Situation {
  totalDu: number;
  arrieres: number;
  cautionAttendue: number;
  cautionVersee: number;
  factures: SituationInvoice[];
}

export interface MySituation extends Situation {
  locataire: { nom: string };
  baux: {
    id: string;
    loyer: number;
    jourEcheance: number;
    unit: { libelle: string; building: { nom: string } };
  }[];
}
