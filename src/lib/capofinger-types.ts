export type CapofingerDifficulty = "f" | "m" | "d";

export const CAPOFINGER_DIFFICULTIES: { value: CapofingerDifficulty; label: string }[] = [
  { value: "f", label: "Fácil" },
  { value: "m", label: "Media" },
  { value: "d", label: "Difícil" },
];

export interface CapofingerQuestion {
  question: string;
  correct: string;
  wrong1: string;
  wrong2: string;
  // Opcional porque las preguntas guardadas antes de la V2 no la tienen; el juego las toma como "m".
  difficulty?: CapofingerDifficulty;
}

// Los clubes se cargan desde el admin y el juego los toma de la API. El id es fijo
// (no cambia al renombrar ni reordenar) y es lo que vincula cada pregunta con su club.
export interface CapofingerClub {
  id: string;
  name: string;
  color1: string; // color principal (#rrggbb)
  color2: string; // color secundario (#rrggbb)
}

export interface CapofingerClubQuestion {
  club: string; // id del club
  difficulty: CapofingerDifficulty;
  question: string;
  correct: string;
  wrong1: string;
  wrong2: string;
}
