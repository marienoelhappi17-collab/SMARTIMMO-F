import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../api";
import SituationVue from "../components/SituationVue";
import { lireErreur } from "../erreurs";
import type { LeaseHistory, Situation, StatutCompte, TenantFile } from "../types";

const fcfa = (n: number) => `${new Intl.NumberFormat("fr-FR").format(n)} FCFA`;
const date = (iso: string) => new Date(iso).toLocaleDateString("fr-FR");

const COMPTE: Record<StatutCompte, string> = {
  AUCUN: "Pas de compte",
  INVITE: "Invitation envoyée",
  ACTIF: "Compte actif",
};
const BAIL: Record<LeaseHistory["statut"], string> = {
  ACTIF: "En cours",
  TERMINE: "Terminé",
  RESILIE: "Résilié",
};

export default function FicheLocataire() {
  const { id } = useParams();
  const [fiche, setFiche] = useState<TenantFile | null>(null);
  const [situation, setSituation] = useState<Situation | null>(null);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    async function charger() {
      try {
        const [f, s] = await Promise.all([
          api<TenantFile>(`/tenants/${id}`),
          api<Situation>(`/tenants/${id}/situation`),
        ]);
        setFiche(f.data);
        setSituation(s.data);
      } catch (err) {
        setErreur(lireErreur(err).message);
      } finally {
        setChargement(false);
      }
    }
    charger();
  }, [id]);

  if (chargement) return <p className="p-4 text-gray-600">Chargement…</p>;

  if (erreur || !fiche || !situation) {
    return (
      <main className="mx-auto max-w-5xl space-y-3 px-4 py-6">
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{erreur || "Locataire introuvable"}</p>
        <Link to="/tenants" className="text-sm text-marque underline">
          Retour aux locataires
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-5xl space-y-5 px-4 py-6">
      <Link to="/tenants" className="text-sm text-marque underline">
        ← Mes locataires
      </Link>

      <header className="rounded-xl bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <h1 className="text-2xl font-bold text-gray-900">{fiche.nom}</h1>
          <span className="rounded bg-marque/10 px-2 py-1 text-xs font-medium text-marque">
            {COMPTE[fiche.statutCompte]}
          </span>
        </div>
        <p className="mt-2 text-sm text-gray-700">{fiche.telephone}</p>
        <p className="text-sm text-gray-500">{fiche.email ?? "Pas d'e-mail"}</p>
        {fiche.cni && <p className="text-sm text-gray-500">CNI : {fiche.cni}</p>}
      </header>

      <SituationVue situation={situation} />

      <section className="rounded-xl bg-white p-4 shadow-sm">
        <h2 className="mb-3 text-base font-semibold text-gray-800">Historique des baux</h2>
        {fiche.leases.length === 0 ? (
          <p className="rounded-lg border border-dashed border-gray-300 px-4 py-6 text-center text-sm text-gray-500">
            Aucun bail pour ce locataire.
          </p>
        ) : (
          <ul className="space-y-2">
            {fiche.leases.map((b) => (
              <li key={b.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-gray-100 p-3 text-sm">
                <div>
                  <p className="font-medium text-gray-900">
                    {b.unit.libelle}, {b.unit.building.nom}
                  </p>
                  <p className="text-gray-500">
                    {date(b.dateDebut)} → {b.dateFin ? date(b.dateFin) : "en cours"} · {fcfa(b.loyer)}
                  </p>
                </div>
                <span className="rounded bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-700">
                  {BAIL[b.statut]}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
