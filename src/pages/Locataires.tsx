import { useCallback, useEffect, useState } from "react";
import type { ChangeEvent, SyntheticEvent } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import Bouton from "../components/Bouton";
import Champ from "../components/Champ";
import { lireErreur } from "../erreurs";
import type { StatutCompte, Tenant } from "../types";

const BADGE: Record<StatutCompte, string> = {
  AUCUN: "bg-gray-100 text-gray-700",
  INVITE: "bg-amber-100 text-amber-800",
  ACTIF: "bg-marque/15 text-marque",
};
const LIBELLE: Record<StatutCompte, string> = {
  AUCUN: "Pas de compte",
  INVITE: "Invitation envoyée",
  ACTIF: "Compte actif",
};

interface FormState {
  nom: string;
  telephone: string;
  email: string;
  cni: string;
}

const VIDE: FormState = { nom: "", telephone: "", email: "", cni: "" };

export default function Locataires() {
  const [locataires, setLocataires] = useState<Tenant[]>([]);
  const [chargement, setChargement] = useState(true);
  const [erreurListe, setErreurListe] = useState("");

  const [form, setForm] = useState<FormState>(VIDE);
  const [champs, setChamps] = useState<Record<string, string>>({});
  const [erreur, setErreur] = useState("");
  const [envoi, setEnvoi] = useState(false);

  const [message, setMessage] = useState("");
  const [erreurAction, setErreurAction] = useState("");
  const [enCours, setEnCours] = useState("");

  const charger = useCallback(async () => {
    try {
      const res = await api<Tenant[]>("/tenants");
      setLocataires(res.data);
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
      // les champs facultatifs vides ne sont pas envoyés
      const corps = {
        nom: form.nom,
        telephone: form.telephone,
        ...(form.email.trim() ? { email: form.email.trim() } : {}),
        ...(form.cni.trim() ? { cni: form.cni.trim() } : {}),
      };
      await api<Tenant>("/tenants", { method: "POST", body: JSON.stringify(corps) });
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

  async function inviter(t: Tenant) {
    setMessage("");
    setErreurAction("");
    setEnCours(t.id);
    try {
      const res = await api<null>(`/tenants/${t.id}/invite`, { method: "POST" });
      setMessage(`${t.nom} : ${res.message}`);
      await charger();
    } catch (err) {
      setErreurAction(`${t.nom} : ${lireErreur(err).message}`);
    } finally {
      setEnCours("");
    }
  }

  return (
    <main className="mx-auto max-w-5xl space-y-5 px-4 py-6">
      <h1 className="text-2xl font-bold text-gray-900">Mes locataires</h1>

      {message && <p className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700">{message}</p>}
      {erreurAction && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{erreurAction}</p>}

      <section>
        {chargement && <p className="text-gray-600">Chargement…</p>}
        {erreurListe && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{erreurListe}</p>}

        {!chargement && !erreurListe && locataires.length === 0 && (
          <p className="rounded-lg border border-dashed border-gray-300 bg-white px-4 py-8 text-center text-sm text-gray-500">
            Aucun locataire pour le moment. Ajoutez la première fiche avec le formulaire.
          </p>
        )}

        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {locataires.map((t) => (
            <li key={t.id} className="rounded-xl bg-white p-4 shadow-sm transition hover:shadow-md">
              <div className="flex items-start justify-between gap-2">
                <h2 className="font-semibold">
                  <Link to={`/tenants/${t.id}`} className="text-marque underline">
                    {t.nom}
                  </Link>
                </h2>
                <span className={`rounded px-2 py-0.5 text-xs font-medium ${BADGE[t.statutCompte]}`}>
                  {LIBELLE[t.statutCompte]}
                </span>
              </div>
              <p className="mt-1 text-sm text-gray-600">{t.telephone}</p>
              <p className="text-sm text-gray-500">{t.email ?? "Pas d'e-mail"}</p>

              <p className="mt-2 text-sm text-gray-700">
                {t.leases[0]
                  ? `${t.leases[0].unit.libelle}, ${t.leases[0].unit.building.nom}`
                  : "Sans bail actif"}
              </p>

              <div className="mt-3 flex flex-wrap gap-2">
                <Link
                  to={`/tenants/${t.id}`}
                  className="rounded-lg border border-marque px-3 py-1.5 text-sm font-medium text-marque hover:bg-marque hover:text-white"
                >
                  Voir la fiche →
                </Link>
                {t.statutCompte !== "ACTIF" &&
                  (t.email ? (
                    <Bouton variante="secondaire" disabled={enCours === t.id} onClick={() => inviter(t)}>
                      {enCours === t.id
                        ? "Envoi…"
                        : t.statutCompte === "INVITE"
                          ? "Renvoyer l'invitation"
                          : "Inviter"}
                    </Bouton>
                  ) : (
                    <p className="self-center text-xs text-gray-500">Ajoutez un e-mail pour inviter.</p>
                  ))}
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-xl bg-white p-4 shadow-sm">
        <h2 className="mb-3 text-base font-semibold text-gray-800">Ajouter un locataire</h2>
        <form onSubmit={handleSubmit} noValidate className="grid gap-4 sm:grid-cols-2">
          <Champ label="Nom" name="nom" value={form.nom} onChange={handleChange} erreur={champs.nom} placeholder="Aïcha Ngono" />
          <Champ label="Téléphone" name="telephone" type="tel" value={form.telephone} onChange={handleChange} erreur={champs.telephone} placeholder="690000070" />
          <Champ label="E-mail (pour l'invitation)" name="email" type="email" value={form.email} onChange={handleChange} erreur={champs.email} />
          <Champ label="N° de CNI (facultatif)" name="cni" value={form.cni} onChange={handleChange} erreur={champs.cni} />
          <div className="sm:col-span-2">
            {erreur && <p className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{erreur}</p>}
            <Bouton type="submit" disabled={envoi}>
              {envoi ? "Ajout…" : "Ajouter le locataire"}
            </Bouton>
          </div>
        </form>
      </section>
    </main>
  );
}
