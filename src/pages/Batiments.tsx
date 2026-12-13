import { useCallback, useEffect, useState } from "react";
import type { ChangeEvent, SyntheticEvent } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import Bouton from "../components/Bouton";
import Champ from "../components/Champ";
import { lireErreur } from "../erreurs";
import type { Building } from "../types";

interface FormState {
  nom: string;
  ville: string;
  quartier: string;
}

const VIDE: FormState = { nom: "", ville: "", quartier: "" };

export default function Batiments() {
  const [batiments, setBatiments] = useState<Building[]>([]);
  const [chargement, setChargement] = useState(true);
  const [erreurListe, setErreurListe] = useState("");

  const [form, setForm] = useState<FormState>(VIDE);
  const [champs, setChamps] = useState<Record<string, string>>({});
  const [erreur, setErreur] = useState("");
  const [envoi, setEnvoi] = useState(false);

  const charger = useCallback(async () => {
    try {
      const res = await api<Building[]>("/buildings");
      setBatiments(res.data);
    } catch (err) {
      setErreurListe(lireErreur(err).message);
    } finally {
      setChargement(false);
    }
  }, []);

  useEffect(() => {
    charger();
  }, [charger]);

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  }

  async function handleSubmit(e: SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    setErreur("");
    setChamps({});
    setEnvoi(true);
    try {
      await api<Building>("/buildings", { method: "POST", body: JSON.stringify(form) });
      setForm(VIDE);
      await charger();
    } catch (err) {
      const lu = lireErreur(err);
      setChamps(lu.champs);
      if (Object.keys(lu.champs).length === 0) setErreur(lu.message);
    } finally {
      setEnvoi(false);
    }
  }

  return (
    <main className="mx-auto max-w-5xl space-y-5 px-4 py-6">
      <h1 className="text-2xl font-bold text-gray-900">Mes bâtiments</h1>

      <section>
        {chargement && <p className="text-gray-600">Chargement…</p>}
        {erreurListe && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{erreurListe}</p>}

        {!chargement && !erreurListe && batiments.length === 0 && (
          <p className="rounded-lg border border-dashed border-gray-300 bg-white px-4 py-8 text-center text-sm text-gray-500">
            Vous n'avez pas encore de bâtiment. Ajoutez le premier avec le formulaire.
          </p>
        )}

        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {batiments.map((b) => (
            <li key={b.id} className="rounded-xl bg-white p-4 shadow-sm transition hover:shadow-md">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="font-semibold">
                    <Link to={`/buildings/${b.id}`} className="text-marque underline">
                      {b.nom}
                    </Link>
                  </h2>
                  <p className="text-sm text-gray-500">
                    {b.quartier}, {b.ville}
                  </p>
                </div>
                <span className="font-bold text-marque">{b.tauxOccupation} %</span>
              </div>
              <p className="mt-3 text-sm text-gray-600">
                {b.nbOccupes} occupé{b.nbOccupes > 1 ? "s" : ""} sur {b.nbLogements} logement
                {b.nbLogements > 1 ? "s" : ""}
              </p>
              <div className="mt-2 h-2 rounded bg-gray-200">
                <div className="h-2 rounded bg-marque" style={{ width: `${b.tauxOccupation}%` }} />
              </div>
              <Link
                to={`/buildings/${b.id}`}
                className="mt-3 inline-block rounded-lg border border-marque px-3 py-1.5 text-sm font-medium text-marque hover:bg-marque hover:text-white"
              >
                Voir le plan →
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-xl bg-white p-4 shadow-sm">
        <h2 className="mb-3 text-base font-semibold text-gray-800">Ajouter un bâtiment</h2>
        <form onSubmit={handleSubmit} noValidate className="grid gap-4 sm:grid-cols-3">
          <Champ label="Nom" name="nom" value={form.nom} onChange={handleChange} erreur={champs.nom} placeholder="Cité Mendong" />
          <Champ label="Ville" name="ville" value={form.ville} onChange={handleChange} erreur={champs.ville} placeholder="Yaoundé" />
          <Champ label="Quartier" name="quartier" value={form.quartier} onChange={handleChange} erreur={champs.quartier} placeholder="Mendong" />
          <div className="sm:col-span-3">
            {erreur && <p className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{erreur}</p>}
            <Bouton type="submit" disabled={envoi}>
              {envoi ? "Ajout…" : "Ajouter le bâtiment"}
            </Bouton>
          </div>
        </form>
      </section>
    </main>
  );
}
