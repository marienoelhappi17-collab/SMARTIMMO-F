import { Link } from "react-router-dom";

interface StatCardProps {
  libelle: string;
  valeur: string;
  aide?: string;
  to?: string;
}

export default function StatCard({ libelle, valeur, aide, to }: StatCardProps) {
  const carte = (
    <div className="h-full rounded-xl border-l-4 border-marque bg-white p-4 shadow-sm">
      <p className="text-xs font-medium uppercase tracking-wide text-gray-500">{libelle}</p>
      <p className="mt-1 text-2xl font-bold text-gray-900">{valeur}</p>
      {aide && <p className="mt-1 text-xs text-gray-500">{aide}</p>}
    </div>
  );

  if (!to) return carte;
  return (
    <Link to={to} className="block rounded-xl transition hover:shadow-md">
      {carte}
    </Link>
  );
}