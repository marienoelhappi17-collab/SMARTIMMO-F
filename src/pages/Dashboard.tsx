import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import StatCard from "../components/StatCard";
import { useAuth } from "../context/AuthContext";
import { ROLE_LABELS } from "../types";
import type { Building } from "../types";

function Section({ titre, children }: { titre: string; children: ReactNode }) {
  return (
    <section className="rounded-xl bg-white p-4 shadow-sm">
      <h2 className="mb-3 text-base font-semibold text-gray-800">{titre}</h2>
      {children}
    </section>
  );
}

function Vide({ texte }: { texte: string }) {
  return (
    <p className="rounded-lg border border-dashed border-gray-300 px-4 py-8 text-center text-sm text-gray-500">
      {texte}
    </p>
  );
}

// Barres grises décoratives : l'emplacement du futur graphique
function GraphiqueVide() {
  const hauteurs = ["h-10", "h-16", "h-12", "h-20", "h-14", "h-24"];
  return (
    <div>
      <div className="flex h-28 items-end gap-3" aria-hidden="true">
        {hauteurs.map((h, i) => (
          <div key={i} className={`flex-1 rounded-t bg-gray-100 ${h}`} />
        ))}
      </div>
      <p className="mt-3 text-center text-sm text-gray-500">
        Le graphique apparaîtra avec les premiers loyers.
      </p>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [batiments, setBatiments] = useState<Building[] | null>(null);

  useEffect(() => {
    if (user?.role !== "BAILLEUR") return;
    api<Building[]>("/buildings")
      .then((res) => setBatiments(res.data))
      .catch(() => setBatiments(null));
  }, [user?.role]);

  if (!user) return null;

  const nbLogements = batiments?.reduce((somme, b) => somme + b.nbLogements, 0) ?? 0;
  const nbOccupes = batiments?.reduce((somme, b) => somme + b.nbOccupes, 0) ?? 0;
  const taux = nbLogements ? Math.round((nbOccupes * 100) / nbLogements) : 0;

  return (
    <main className="mx-auto max-w-5xl space-y-5 px-4 py-6">
      <header className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-bold text-gray-900">Bonjour {user.nom}</h1>
        <span className="rounded bg-marque/10 px-2 py-1 text-sm font-medium text-marque">
          {ROLE_LABELS[user.role]}
        </span>
      </header>

      {user.role === "BAILLEUR" ? (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatCard
              libelle="Bâtiments"
              valeur={batiments ? String(batiments.length) : "—"}
              aide="Voir mes bâtiments"
              to="/buildings"
            />
            <StatCard
              libelle="Taux d'occupation"
              valeur={batiments ? `${taux} %` : "—"}
             aide={batiments ? `${nbOccupes} sur ${nbLogements} logement${nbLogements > 1 ? "s" : ""} occupé${nbOccupes > 1 ? "s" : ""}` : "Logements occupés"}
              to="/buildings"
            />
            <StatCard libelle="Loyers attendus" valeur="—" aide="Ce mois-ci" />
            <StatCard libelle="Arriérés" valeur="—" aide="Loyers impayés" />
          </div>

          <div className="grid gap-5 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <Section titre="Loyers encaissés sur 6 mois">
                <GraphiqueVide />
              </Section>
            </div>
            <Section titre="Derniers paiements">
              <Vide texte="Aucun paiement enregistré pour le moment." />
            </Section>
          </div>

          <Link to="/buildings" className="inline-block text-sm text-marque underline">
            Gérer mes bâtiments
          </Link>
        </>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
            <StatCard libelle="Reste dû" valeur="—" aide="Loyer du mois" />
            <StatCard libelle="Loyer mensuel" valeur="—" aide="Charges comprises" />
            <StatCard libelle="Prochaine échéance" valeur="—" aide="Date limite de paiement" />
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            <Section titre="Mon logement">
              <Vide texte="Votre bailleur n'a pas encore associé de logement à votre compte." />
            </Section>
            <Section titre="Mes paiements">
              <Vide texte="Aucun paiement enregistré pour le moment." />
            </Section>
          </div>

          <Link to="/espace-locataire" className="inline-block text-sm text-marque underline">
            Ouvrir l'espace locataire
          </Link>
        </>
      )}
    </main>
  );
}