import { useEffect, useState } from "react";
import type { ChangeEvent, ReactNode, SyntheticEvent } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import Bouton from "../components/Bouton";
import Champ from "../components/Champ";
import { lireErreur } from "../erreurs";
import type { Building, Tenant, Unit } from "../types";

interface UniteLibre {
  id: string;
  label: string;
}

interface FormState {
  unitId: string;
  tenantId: string;
  dateDebut: string;
  caution: string;
  jourEcheance: string;
  occupants: string;
}

const VIDE: FormState = {
  unitId: "",
  tenantId: "",
  dateDebut: new Date().toISOString().slice(0, 10),
  caution: "",
  jourEcheance: "5",
  occupants: "1",
};

const fcfa = (n: number) => `${new Intl.NumberFormat("fr-FR").format(n)} FCFA`;

function Selection({
  label,
  name,
  value,
  onChange,
  erreur,
  children,
}: {
  label: string;
  name: string;
  value: string;
  onChange: (e: ChangeEvent<HTMLSelectElement>) => void;
  erreur?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={name} className="mb-1 block text-sm font-medium text-gray-700">
        {label}
      </label>
      <select
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        className={`w-full rounded-lg border bg-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-marque ${
          erreur ? "border-red-500" : "border-gray-300"
        }`}
      >
        {children}
      </select>
      {erreur && <p className="mt-1 text-sm text-red-600">{erreur}</p>}
    </div>
  );
}

export default function NouveauBail() {
  const [unites, setUnites] = useState<UniteLibre[]>([]);
  const [locataires, setLocataires] = useState<Tenant[]>([]);
  const [chargement, setChargement] = useState(true);
  const [erreurPage, setErreurPage] = useState("");

  const [form, setForm] = useState<FormState>(VIDE);
  const [champs, setChamps] = useState<Record<string, string>>({});
  const [erreur, setErreur] = useState("");
  const [succes, setSucces] = useState("");
  const [envoi, setEnvoi] = useState(false);

  useEffect(() => {
    async function charger() {
      try {
        const batiments = (await api<Building[]>("/buildings")).data;
        const listes = await Promise.all(
          batiments.map(async (b) => {
            const res = await api<Unit[]>(`/buildings/${b.id}/units`);
            return res.data
              .filter((u) => u.statut === "LIBRE")
              .map((u) => ({ id: u.id, label: `${b.nom} · ${u.libelle} (${fcfa(u.loyer)})` }));
          }),
        );
        setUnites(listes.flat());
        setLocataires((await api<Tenant[]>("/tenants")).data);
      } catch (err) {
        setErreurPage(lireErreur(err).message);
      } finally {
        setChargement(false);
      }
    }
    charger();
  }, []);

  function handleChange(e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  }

  async function handleSubmit(e: SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    setErreur("");
    setChamps({});
    setSucces("");
    setEnvoi(true);
    try {
      const res = await api<{ invoices: { type: string; montant: number }[] }>("/leases", {
        method: "POST",
        body: JSON.stringify({
          unitId: form.unitId,
          tenantId: form.tenantId,
          dateDebut: form.dateDebut,
          caution: Number(form.caution),
          jourEcheance: Number(form.jourEcheance),
          occupants: Number(form.occupants),
        }),
      });
      const loyer = res.data.invoices.find((f) => f.type === "LOYER");
      setSucces(`Bail créé. Premier loyer : ${loyer ? fcfa(loyer.montant) : "—"}.`);
      setUnites((liste) => liste.filter((u) => u.id !== form.unitId));
      setForm({ ...VIDE, dateDebut: form.dateDebut });
    } catch (err) {
      const lu = lireErreur(err);
      setChamps(lu.champs);
      if (Object.keys(lu.champs).length === 0) setErreur(lu.message);
    } finally {
      setEnvoi(false);
    }
  }

  if (chargement) return <p className="p-4 text-gray-600">Chargement…</p>;

  return (
    <main className="mx-auto max-w-2xl space-y-5 px-4 py-6">
      <h1 className="text-2xl font-bold text-gray-900">Nouveau bail</h1>

      {erreurPage && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{erreurPage}</p>}

      {!erreurPage && (unites.length === 0 || locataires.length === 0) && !succes && (
        <p className="rounded-lg border border-dashed border-gray-300 bg-white px-4 py-6 text-center text-sm text-gray-600">
          {unites.length === 0
            ? "Aucun logement libre. Ajoutez un logement dans le plan d'un bâtiment."
            : "Aucune fiche locataire. Ajoutez un locataire avant de créer un bail."}{" "}
          <Link to="/buildings" className="text-marque underline">
            Mes bâtiments
          </Link>
        </p>
      )}

      {succes && (
        <p className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700">
          {succes}{" "}
          <Link to="/loyers" className="font-medium underline">
            Voir les loyers
          </Link>
        </p>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4 rounded-xl bg-white p-4 shadow-sm">
        <Selection label="Logement libre" name="unitId" value={form.unitId} onChange={handleChange} erreur={champs.unitId}>
          <option value="">Choisir un logement</option>
          {unites.map((u) => (
            <option key={u.id} value={u.id}>
              {u.label}
            </option>
          ))}
        </Selection>

        <Selection label="Locataire" name="tenantId" value={form.tenantId} onChange={handleChange} erreur={champs.tenantId}>
          <option value="">Choisir un locataire</option>
          {locataires.map((t) => (
            <option key={t.id} value={t.id}>
              {t.nom}
            </option>
          ))}
        </Selection>

        <div>
          <label htmlFor="dateDebut" className="mb-1 block text-sm font-medium text-gray-700">
            Date de début
          </label>
          <input
            id="dateDebut"
            name="dateDebut"
            type="date"
            value={form.dateDebut}
            onChange={handleChange}
            className={`w-full rounded-lg border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-marque ${
              champs.dateDebut ? "border-red-500" : "border-gray-300"
            }`}
          />
          {champs.dateDebut && <p className="mt-1 text-sm text-red-600">{champs.dateDebut}</p>}
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <Champ label="Caution (FCFA)" name="caution" value={form.caution} onChange={handleChange} erreur={champs.caution} placeholder="100000" />
          <Champ label="Jour d'échéance" name="jourEcheance" value={form.jourEcheance} onChange={handleChange} erreur={champs.jourEcheance} />
          <Champ label="Occupants" name="occupants" value={form.occupants} onChange={handleChange} erreur={champs.occupants} />
        </div>

        <p className="text-xs text-gray-500">
          Le loyer du logement est figé à la signature. Le premier loyer est calculé au prorata des jours restants du mois.
        </p>

        {erreur && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{erreur}</p>}

        <Bouton type="submit" pleineLargeur disabled={envoi}>
          {envoi ? "Création…" : "Créer le bail"}
        </Bouton>
      </form>
    </main>
  );
}
