import StatCard from "./StatCard";
import type { InvoiceStatus, Situation } from "../types";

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
const MODES: Record<string, string> = {
  ESPECES: "Espèces",
  MOBILE_MONEY: "Mobile Money",
  VIREMENT: "Virement",
  AUTRE: "Autre",
};

const date = (iso: string) => new Date(iso).toLocaleDateString("fr-FR");

export default function SituationVue({ situation }: { situation: Situation }) {
  const { totalDu, arrieres, cautionAttendue, cautionVersee, factures } = situation;

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard libelle="Reste dû" valeur={fcfa(totalDu)} aide="Loyers et charges" />
        <StatCard libelle="Arriérés" valeur={fcfa(arrieres)} aide="Échéance dépassée" />
        <StatCard libelle="Caution versée" valeur={fcfa(cautionVersee)} aide={`sur ${fcfa(cautionAttendue)}`} />
        <StatCard libelle="Factures" valeur={String(factures.length)} aide="Historique complet" />
      </div>

      <section className="rounded-xl bg-white p-4 shadow-sm">
        <h2 className="mb-3 text-base font-semibold text-gray-800">Loyers et paiements</h2>

        {factures.length === 0 ? (
          <p className="rounded-lg border border-dashed border-gray-300 px-4 py-8 text-center text-sm text-gray-500">
            Aucune facture pour le moment.
          </p>
        ) : (
          <ul className="space-y-3">
            {factures.map((f) => (
              <li key={f.id} className="rounded-lg border border-gray-100 p-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-medium text-gray-900">
                      {f.type === "CAUTION" ? "Caution" : `Loyer ${f.periode}`}
                    </p>
                    <p className="text-sm text-gray-500">
                      {f.lease.unit.libelle} · échéance {date(f.echeance)}
                    </p>
                  </div>
                  <span className={`rounded px-2 py-0.5 text-xs font-bold ${BADGE[f.statut]}`}>
                    {LIBELLE[f.statut]}
                  </span>
                </div>
                <p className="mt-1 text-sm text-gray-700">
                  {fcfa(f.montant)} · payé {fcfa(f.montantPaye)}
                </p>
                {f.payments.length > 0 && (
                  <ul className="mt-2 space-y-1 border-t border-gray-100 pt-2 text-sm text-gray-600">
                    {f.payments.map((p) => (
                      <li key={p.id}>
                        {date(p.payeLe)} · {fcfa(p.montant)} · {MODES[p.mode] ?? p.mode}
                        {p.reference ? ` (${p.reference})` : ""}
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
