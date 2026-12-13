import { useCallback, useEffect, useState } from "react";
import type { ChangeEvent, SyntheticEvent } from "react";
import { api } from "../api";
import Bouton from "../components/Bouton";
import { lireErreur } from "../erreurs";
import type { InvoiceList, InvoiceRow, InvoiceStatus } from "../types";

const fcfa = (n: number) => `${new Intl.NumberFormat("fr-FR").format(n)} FCFA`;

const BADGE: Record<InvoiceStatus, string> = {
  PAYEE: "bg-green-100 text-green-800",
  PARTIELLE: "bg-orange-100 text-orange-800",
  IMPAYEE: "bg-red-100 text-red-800",
  ANNULEE: "bg-gray-100 text-gray-600",
};
const LIBELLE: Record<InvoiceStatus, string> = {
  PAYEE: "Payé",
  PARTIELLE: "Partiel",
  IMPAYEE: "Impayé",
  ANNULEE: "Annulé",
};

type Filtre = "TOUS" | InvoiceStatus;
const FILTRES: { valeur: Filtre; libelle: string }[] = [
  { valeur: "TOUS", libelle: "Tous" },
  { valeur: "IMPAYEE", libelle: "Impayés" },
  { valeur: "PARTIELLE", libelle: "Partiels" },
  { valeur: "PAYEE", libelle: "Payés" },
];

const moisActuel = () => new Date().toISOString().slice(0, 7);

export default function Loyers() {
  const [periode, setPeriode] = useState(moisActuel());
  const [donnees, setDonnees] = useState<InvoiceList | null>(null);
  const [chargement, setChargement] = useState(true);
  const [erreurPage, setErreurPage] = useState("");
  const [filtre, setFiltre] = useState<Filtre>("TOUS");

  const [message, setMessage] = useState("");
  const [erreurAction, setErreurAction] = useState("");
  const [enCours, setEnCours] = useState("");

  const [payId, setPayId] = useState("");
  const [montant, setMontant] = useState("");
  const [mode, setMode] = useState("ESPECES");

  const charger = useCallback(async () => {
    setChargement(true);
    try {
      const res = await api<InvoiceList>(`/invoices?periode=${periode}`);
      setDonnees(res.data);
      setErreurPage("");
    } catch (err) {
      setErreurPage(lireErreur(err).message);
    } finally {
      setChargement(false);
    }
  }, [periode]);

  useEffect(() => {
    charger();
  }, [charger]);

  async function generer() {
    setMessage("");
    setErreurAction("");
    setEnCours("generer");
    try {
      const res = await api<{ crees: number; dejaExistants: number }>("/invoices/generate", {
        method: "POST",
        body: JSON.stringify({ periode }),
      });
      setMessage(`${res.data.crees} loyer(s) créé(s), ${res.data.dejaExistants} déjà existant(s).`);
      await charger();
    } catch (err) {
      setErreurAction(lireErreur(err).message);
    } finally {
      setEnCours("");
    }
  }

  function ouvrirPaiement(f: InvoiceRow) {
    setPayId(f.id);
    setMontant(String(f.montant - f.montantPaye));
    setMode("ESPECES");
    setMessage("");
    setErreurAction("");
  }

  async function encaisser(e: SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");
    setErreurAction("");
    setEnCours(payId);
    try {
      const res = await api<{ reste: number; emailEnvoye: boolean }>(`/invoices/${payId}/payments`, {
        method: "POST",
        body: JSON.stringify({ montant: Number(montant), mode }),
      });
      setMessage(
        `Paiement enregistré. Reste dû : ${fcfa(res.data.reste)}.` +
          (res.data.emailEnvoye ? " Un e-mail de confirmation a été envoyé au locataire." : ""),
      );
      setPayId("");
      await charger();
    } catch (err) {
      const lu = lireErreur(err);
      setErreurAction(lu.champs.montant ?? lu.champs.mode ?? lu.message);
    } finally {
      setEnCours("");
    }
  }

  async function rappeler(f: InvoiceRow) {
    setMessage("");
    setErreurAction("");
    setEnCours(f.id);
    try {
      const res = await api<null>(`/invoices/${f.id}/remind`, { method: "POST" });
      setMessage(`${f.lease.tenant.nom} : ${res.message}`);
    } catch (err) {
      setErreurAction(`${f.lease.tenant.nom} : ${lireErreur(err).message}`);
    } finally {
      setEnCours("");
    }
  }

  const liste = (donnees?.invoices ?? []).filter((f) => filtre === "TOUS" || f.statut === filtre);
  const reste = donnees ? donnees.attendu - donnees.encaisse : 0;

  return (
    <main className="mx-auto max-w-5xl space-y-5 px-4 py-6">
      <h1 className="text-2xl font-bold text-gray-900">Loyers du mois</h1>

      <section className="flex flex-wrap items-end gap-3 rounded-xl bg-white p-4 shadow-sm">
        <div>
          <label htmlFor="periode" className="mb-1 block text-sm font-medium text-gray-700">
            Mois
          </label>
          <input
            id="periode"
            type="month"
            value={periode}
            onChange={(e: ChangeEvent<HTMLInputElement>) => setPeriode(e.target.value)}
            className="rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-marque"
          />
        </div>
        <Bouton disabled={enCours === "generer" || !periode} onClick={generer}>
          {enCours === "generer" ? "Génération…" : "Générer les loyers du mois"}
        </Bouton>
      </section>

      {message && <p className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700">{message}</p>}
      {erreurAction && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{erreurAction}</p>}

      {donnees && (
        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-xl border-l-4 border-marque bg-white p-3 shadow-sm">
            <p className="text-xs uppercase text-gray-500">Attendu</p>
            <p className="font-bold text-gray-900">{fcfa(donnees.attendu)}</p>
          </div>
          <div className="rounded-xl border-l-4 border-marque bg-white p-3 shadow-sm">
            <p className="text-xs uppercase text-gray-500">Encaissé</p>
            <p className="font-bold text-gray-900">{fcfa(donnees.encaisse)}</p>
          </div>
          <div className="rounded-xl border-l-4 border-marque bg-white p-3 shadow-sm">
            <p className="text-xs uppercase text-gray-500">Reste</p>
            <p className="font-bold text-gray-900">{fcfa(reste)}</p>
          </div>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {FILTRES.map((f) => (
          <button
            key={f.valeur}
            type="button"
            onClick={() => setFiltre(f.valeur)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium ${
              filtre === f.valeur
                ? "bg-marque text-white"
                : "border border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
            }`}
          >
            {f.libelle}
          </button>
        ))}
      </div>

      {chargement && <p className="text-gray-600">Chargement…</p>}
      {erreurPage && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{erreurPage}</p>}

      {!chargement && !erreurPage && liste.length === 0 && (
        <p className="rounded-lg border border-dashed border-gray-300 bg-white px-4 py-8 text-center text-sm text-gray-500">
          Aucun loyer pour ce mois. Cliquez sur « Générer les loyers du mois ».
        </p>
      )}

      <ul className="space-y-3">
        {liste.map((f) => {
          const resteDu = f.montant - f.montantPaye;
          return (
            <li key={f.id} className="rounded-xl bg-white p-4 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="font-semibold text-gray-900">{f.lease.tenant.nom}</p>
                  <p className="text-sm text-gray-500">
                    {f.lease.unit.libelle}, {f.lease.unit.building.nom}
                    {f.type === "CAUTION" ? " · Caution" : ""}
                  </p>
                </div>
                <span className={`rounded px-2 py-0.5 text-xs font-bold ${BADGE[f.statut]}`}>
                  {LIBELLE[f.statut]}
                </span>
              </div>

              <p className="mt-2 text-sm text-gray-700">
                {fcfa(f.montant)} · payé {fcfa(f.montantPaye)} · échéance{" "}
                {new Date(f.echeance).toLocaleDateString("fr-FR")}
              </p>

              {(f.statut === "IMPAYEE" || f.statut === "PARTIELLE") && payId !== f.id && (
                <div className="mt-3 flex flex-wrap gap-2">
                  <Bouton onClick={() => ouvrirPaiement(f)}>Encaisser</Bouton>
                  <Bouton variante="secondaire" disabled={enCours === f.id} onClick={() => rappeler(f)}>
                    {enCours === f.id ? "Envoi…" : "Envoyer un rappel"}
                  </Bouton>
                </div>
              )}

              {payId === f.id && (
                <form onSubmit={encaisser} className="mt-3 flex flex-wrap items-end gap-3 border-t border-gray-100 pt-3">
                  <div>
                    <label htmlFor="montant" className="mb-1 block text-sm font-medium text-gray-700">
                      Montant (reste {fcfa(resteDu)})
                    </label>
                    <input
                      id="montant"
                      value={montant}
                      onChange={(e: ChangeEvent<HTMLInputElement>) => setMontant(e.target.value)}
                      className="w-40 rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-marque"
                    />
                  </div>
                  <div>
                    <label htmlFor="mode" className="mb-1 block text-sm font-medium text-gray-700">
                      Mode
                    </label>
                    <select
                      id="mode"
                      value={mode}
                      onChange={(e) => setMode(e.target.value)}
                      className="rounded-lg border border-gray-300 bg-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-marque"
                    >
                      <option value="ESPECES">Espèces</option>
                      <option value="MOBILE_MONEY">Mobile Money</option>
                      <option value="VIREMENT">Virement</option>
                      <option value="AUTRE">Autre</option>
                    </select>
                  </div>
                  <Bouton type="submit" disabled={enCours === payId}>
                    {enCours === payId ? "Enregistrement…" : "Valider"}
                  </Bouton>
                  <Bouton variante="secondaire" onClick={() => setPayId("")}>
                    Annuler
                  </Bouton>
                </form>
              )}
            </li>
          );
        })}
      </ul>
    </main>
  );
}
