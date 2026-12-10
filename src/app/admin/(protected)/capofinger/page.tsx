import { getCapofingerSettings } from "@/lib/capofinger";
import { CapofingerForm } from "./capofinger-form";
import { ClubsForm } from "./clubs-form";

export default async function CapofingerAdminPage() {
  const settings = await getCapofingerSettings();

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold">Minijuego CapoFinger</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Preguntas que le tocan al jugador que recibe un gol: si acierta, el gol vale 1; si falla,
          vale 2. Podés editar o borrar cualquiera, incluidas las que vienen de fábrica, y agregar
          las que quieras. Se juega en{" "}
          <a href="/games/capofinger.html" target="_blank" rel="noopener noreferrer" className="underline">
            /games/capofinger.html
          </a>
          .
        </p>
      </div>

      <section className="space-y-3">
        <div>
          <h2 className="text-lg font-semibold">Preguntas generales</h2>
          <p className="text-sm text-muted-foreground">
            Se usan en el modo torneo y cuando no se elige club. La dificultad define en qué nivel
            aparece cada una.
          </p>
        </div>
        <CapofingerForm questions={settings.questions} />
      </section>

      <section className="space-y-3 border-t pt-6">
        <div>
          <h2 className="text-lg font-semibold">Clubes y sus preguntas</h2>
          <p className="text-sm text-muted-foreground">
            Los clubes que aparecen para elegir en el juego, con sus colores y sus preguntas. Si
            agregás un club acá, aparece solo en el juego. Si en el nivel elegido el club no tiene
            preguntas, el juego usa las de ese club de cualquier nivel.
          </p>
        </div>
        <ClubsForm clubs={settings.clubs} questions={settings.clubQuestions} />
      </section>
    </div>
  );
}
