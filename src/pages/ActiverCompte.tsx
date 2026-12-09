import { useState } from "react";
import type { ChangeEvent, SyntheticEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { api } from "../api";
import Bouton from "../components/Bouton";
import CarteAuth from "../components/CarteAuth";
import Champ from "../components/Champ";
import { lireErreur } from "../erreurs";

export default function ActiverCompte() {
  const [params] = useSearchParams();
  const token = params.get("token") ?? "";

  const [password, setPassword] = useState("");
  const [champs, setChamps] = useState<Record<string, string>>({});
  const [erreur, setErreur] = useState("");
  const [succes, setSucces] = useState("");
  const [chargement, setChargement] = useState(false);

  async function handleSubmit(e: SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    setErreur("");
    setChamps({});
    setChargement(true);
    try {
      const res = await api<null>("/auth/accept-invite", {
        method: "POST",
        body: JSON.stringify({ token, password }),
      });
      setSucces(res.message);
    } catch (err) {
      const lu = lireErreur(err);
      setChamps(lu.champs);
      if (Object.keys(lu.champs).length === 0) setErreur(lu.message);
    } finally {
      setChargement(false);
    }
  }

  return (
    <CarteAuth titre="Activer mon compte">
      {!token ? (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">Lien d'invitation invalide.</p>
      ) : succes ? (
        <p className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700">{succes}</p>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <p className="text-sm text-gray-600">
            Votre bailleur vous a invité. Choisissez votre mot de passe pour ouvrir votre espace locataire.
          </p>
          <Champ
            label="Mot de passe"
            name="password"
            type="password"
            value={password}
            onChange={(e: ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
            erreur={champs.password}
            autoComplete="new-password"
          />
          {erreur && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{erreur}</p>}
          <Bouton type="submit" pleineLargeur disabled={chargement}>
            {chargement ? "Activation…" : "Activer mon compte"}
          </Bouton>
        </form>
      )}
      <p className="text-center text-sm">
        <Link to="/login" className="text-marque underline">
          Aller à la connexion
        </Link>
      </p>
    </CarteAuth>
  );
}