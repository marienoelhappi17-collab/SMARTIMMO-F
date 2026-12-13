import { useEffect, useState } from "react";
import { api } from "../api";
import SituationVue from "../components/SituationVue";
import { lireErreur } from "../erreurs";
import type { MySituation } from "../types";

const fcfa = (n: number) => `${new Intl.NumberFormat("fr-FR").format(n)} FCFA`;

export default function EspaceLocataire() {
  const [data, setData] = useState<MySituation | null>(null);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    api<MySituation>("/me/situation")
      .then((res) => setData(res.data))
      .catch((err) => setErreur(lireErreur(err).message))
      .finally(() => setChargement(false));
  }, []);

  if (chargement) return <p className="p-4 text-gray-600">Chargement…</p>;

  return (
    <main className="mx-auto max-w-5xl space-y-5 px-4 py-6">
      <h1 className="text-2xl font-bold text-gray-900">Mes loyers</h1>

      {erreur && (
        <p className="rounded-lg border border-dashed border-gray-300 bg-white px-4 py-8 text-center text-sm text-gray-600">
          {erreur}
        </p>
      )}

      {data && (
        <>
          {data.baux[0] && (
            <p className="rounded-xl bg-white p-4 text-sm text-gray-700 shadow-sm">
              <span className="font-semibold text-gray-900">
                {data.baux[0].unit.libelle}, {data.baux[0].unit.building.nom}
              </span>{" "}
              · loyer {fcfa(data.baux[0].loyer)} · échéance le {data.baux[0].jourEcheance} de chaque mois
            </p>
          )}
          <SituationVue situation={data} />
          <p className="text-center text-xs text-gray-500">
            Cet espace est en lecture seule. Pour payer, contactez votre bailleur.
          </p>
        </>
      )}
    </main>
  );
}
