type ArtisanInitialsInput = {
  prenom?: string | null;
  nom?: string | null;
  company_name?: string | null;
  nom_entreprise?: string | null;
  email?: string | null;
};

function firstLetter(value: string): string {
  const match = value.match(/[A-Za-zÀ-ÖØ-öø-ÿ]/);
  return match ? match[0].toUpperCase() : "";
}

function companyName(input: ArtisanInitialsInput): string {
  return (
    input.company_name?.trim() ||
    input.nom_entreprise?.trim() ||
    ""
  );
}

export function getArtisanInitials(input: ArtisanInitialsInput): string | null {
  const prenom = input.prenom?.trim() ?? "";
  const nom = input.nom?.trim() ?? "";
  const entreprise = companyName(input);
  const email = input.email?.trim() ?? "";

  if (prenom && nom) {
    const a = firstLetter(prenom);
    const b = firstLetter(nom);
    if (a && b) return `${a}${b}`;
  }

  if (prenom && entreprise) {
    const firstCompanyWord = entreprise.split(/\s+/).filter(Boolean)[0] ?? entreprise;
    const a = firstLetter(prenom);
    const b = firstLetter(firstCompanyWord);
    if (a && b) return `${a}${b}`;
  }

  if (prenom) {
    const a = firstLetter(prenom);
    if (a) return a;
  }

  if (entreprise) {
    const a = firstLetter(entreprise);
    if (a) return a;
  }

  if (email) {
    const local = email.split("@")[0] ?? email;
    const a = firstLetter(local);
    if (a) return a;
  }

  return null;
}