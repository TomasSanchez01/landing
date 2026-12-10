"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AlertCircle, CheckCircle, Plus, Trash2 } from "lucide-react";
import {
  CAPOFINGER_DIFFICULTIES,
  type CapofingerClub,
  type CapofingerClubQuestion,
  type CapofingerDifficulty,
} from "@/lib/capofinger-types";
import { updateCapofingerSettings } from "../actions";

type TextField = "question" | "correct" | "wrong1" | "wrong2";
const HEX = /^#[0-9a-f]{6}$/i;

const newClubId = () => `club-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

export function ClubsForm({
  clubs: initialClubs,
  questions: initialQuestions,
}: {
  clubs: CapofingerClub[];
  questions: CapofingerClubQuestion[];
}) {
  const [clubs, setClubs] = useState<CapofingerClub[]>(initialClubs);
  const [questions, setQuestions] = useState<CapofingerClubQuestion[]>(initialQuestions);
  const [selectedId, setSelectedId] = useState(initialClubs[0]?.id ?? "");
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [isPending, startTransition] = useTransition();

  const club = clubs.find((c) => c.id === selectedId) ?? clubs[0];
  const clubLabel = (c?: CapofingerClub) => c?.name.trim() || "Club sin nombre";

  // Se muestran sólo las del club elegido, pero se edita y guarda la lista completa.
  const visible = questions
    .map((q, index) => ({ q, index }))
    .filter(({ q }) => club && q.club === club.id);
  const countByClub = (id: string) => questions.filter((q) => q.club === id).length;

  const touch = () => setSaved(false);

  // --- Clubes ---
  const addClub = () => {
    touch();
    const c: CapofingerClub = { id: newClubId(), name: "", color1: "#d3202b", color2: "#ffffff" };
    setClubs((prev) => [...prev, c]);
    setSelectedId(c.id);
  };

  const updateClub = (field: "name" | "color1" | "color2", value: string) => {
    if (!club) return;
    touch();
    setClubs((prev) => prev.map((c) => (c.id === club.id ? { ...c, [field]: value } : c)));
  };

  const removeClub = () => {
    if (!club) return;
    if (clubs.length === 1) {
      setError("Tiene que quedar al menos un club.");
      return;
    }
    const n = countByClub(club.id);
    const msg = n
      ? `¿Borrar ${clubLabel(club)} y sus ${n} preguntas?`
      : `¿Borrar ${clubLabel(club)}?`;
    if (!confirm(msg)) return;
    touch();
    const rest = clubs.filter((c) => c.id !== club.id);
    setClubs(rest);
    setQuestions((prev) => prev.filter((q) => q.club !== club.id));
    setSelectedId(rest[0].id);
  };

  const moveClub = (dir: -1 | 1) => {
    if (!club) return;
    const i = clubs.findIndex((c) => c.id === club.id);
    const j = i + dir;
    if (j < 0 || j >= clubs.length) return;
    touch();
    setClubs((prev) => {
      const next = [...prev];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  };

  // --- Preguntas ---
  const addQuestion = () => {
    if (!club) return;
    touch();
    setQuestions((prev) => [
      ...prev,
      { club: club.id, difficulty: "m", question: "", correct: "", wrong1: "", wrong2: "" },
    ]);
  };

  const removeQuestion = (index: number) => {
    touch();
    setQuestions((prev) => prev.filter((_, i) => i !== index));
  };

  const updateText = (index: number, field: TextField, value: string) => {
    touch();
    setQuestions((prev) => prev.map((q, i) => (i === index ? { ...q, [field]: value } : q)));
  };

  const updateDifficulty = (index: number, difficulty: CapofingerDifficulty) => {
    touch();
    setQuestions((prev) => prev.map((q, i) => (i === index ? { ...q, difficulty } : q)));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSaved(false);

    const cleanClubs = clubs.map((c) => ({ ...c, name: c.name.trim() }));
    const badClub = cleanClubs.find((c) => !c.name || !HEX.test(c.color1) || !HEX.test(c.color2));
    if (badClub) {
      setSelectedId(badClub.id);
      setError("Cada club tiene que tener nombre y sus dos colores.");
      return;
    }

    const ids = new Set(cleanClubs.map((c) => c.id));
    const cleaned = questions
      .filter((q) => ids.has(q.club))
      .map((q) => ({
        club: q.club,
        difficulty: q.difficulty,
        question: q.question.trim(),
        correct: q.correct.trim(),
        wrong1: q.wrong1.trim(),
        wrong2: q.wrong2.trim(),
      }))
      .filter((q) => q.question || q.correct || q.wrong1 || q.wrong2);

    const incomplete = cleaned.find((q) => !q.question || !q.correct || !q.wrong1 || !q.wrong2);
    if (incomplete) {
      setSelectedId(incomplete.club);
      setError(
        `Hay una pregunta incompleta en ${clubLabel(cleanClubs.find((c) => c.id === incomplete.club))}: cada pregunta tiene que tener el texto y las tres respuestas.`
      );
      return;
    }

    startTransition(async () => {
      try {
        await updateCapofingerSettings({ clubs: cleanClubs, clubQuestions: cleaned });
        setClubs(cleanClubs);
        setQuestions(cleaned);
        setSaved(true);
      } catch {
        setError("No se pudo guardar. Intentá de nuevo.");
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {clubs.map((c) => (
          <Button
            key={c.id}
            type="button"
            size="sm"
            variant={club?.id === c.id ? "default" : "outline"}
            onClick={() => setSelectedId(c.id)}
          >
            <span
              className="inline-block w-3 h-3 rounded-sm mr-1.5 border border-black/20"
              style={{ background: `linear-gradient(90deg, ${c.color1} 50%, ${c.color2} 50%)` }}
            />
            {clubLabel(c)} ({countByClub(c.id)})
          </Button>
        ))}
        <Button type="button" size="sm" variant="ghost" onClick={addClub}>
          <Plus className="w-4 h-4 mr-1" />
          Agregar club
        </Button>
      </div>

      {club && (
        <div className="flex flex-wrap items-center gap-2 rounded-lg bg-muted/40 p-3">
          <Input
            value={club.name}
            onChange={(e) => updateClub("name", e.target.value)}
            placeholder="Nombre del club"
            className="w-48"
          />
          <label className="flex items-center gap-1.5 text-sm">
            Color 1
            <input
              type="color"
              value={club.color1}
              onChange={(e) => updateClub("color1", e.target.value)}
              className="h-9 w-10 cursor-pointer rounded border border-input bg-transparent"
            />
          </label>
          <label className="flex items-center gap-1.5 text-sm">
            Color 2
            <input
              type="color"
              value={club.color2}
              onChange={(e) => updateClub("color2", e.target.value)}
              className="h-9 w-10 cursor-pointer rounded border border-input bg-transparent"
            />
          </label>
          <div className="ml-auto flex gap-1">
            <Button type="button" variant="ghost" size="sm" onClick={() => moveClub(-1)} title="Mover antes">
              ←
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={() => moveClub(1)} title="Mover después">
              →
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={removeClub}>
              <Trash2 className="w-4 h-4 mr-1" />
              Borrar club
            </Button>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {visible.map(({ q, index }) => (
          <div key={index} className="space-y-2 rounded-lg border border-border/50 p-3">
            <div className="flex items-center gap-2">
              <Input
                value={q.question}
                onChange={(e) => updateText(index, "question", e.target.value)}
                placeholder={`Pregunta sobre ${clubLabel(club)}`}
              />
              <select
                value={q.difficulty}
                onChange={(e) => updateDifficulty(index, e.target.value as CapofingerDifficulty)}
                className="h-9 rounded-md border border-input bg-transparent px-2 text-sm"
                title="Dificultad"
              >
                {CAPOFINGER_DIFFICULTIES.map((d) => (
                  <option key={d.value} value={d.value}>
                    {d.label}
                  </option>
                ))}
              </select>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => removeQuestion(index)}
                title="Eliminar pregunta"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
            <div className="grid gap-2 sm:grid-cols-3">
              <Input
                value={q.correct}
                onChange={(e) => updateText(index, "correct", e.target.value)}
                placeholder="Respuesta correcta"
                className="border-green-600/60"
              />
              <Input
                value={q.wrong1}
                onChange={(e) => updateText(index, "wrong1", e.target.value)}
                placeholder="Respuesta incorrecta"
              />
              <Input
                value={q.wrong2}
                onChange={(e) => updateText(index, "wrong2", e.target.value)}
                placeholder="Respuesta incorrecta"
              />
            </div>
          </div>
        ))}
        {club && visible.length === 0 && (
          <p className="text-sm text-muted-foreground">
            {clubLabel(club)} no tiene preguntas propias. Mientras esté así, al elegir este club el
            juego usa las preguntas generales.
          </p>
        )}
      </div>

      {club && (
        <Button type="button" variant="outline" onClick={addQuestion}>
          <Plus className="w-4 h-4 mr-1.5" />
          Agregar pregunta de {clubLabel(club)}
        </Button>
      )}

      {error && (
        <p className="text-sm text-destructive flex items-center gap-1.5">
          <AlertCircle className="w-4 h-4" />
          {error}
        </p>
      )}
      {saved && (
        <p className="text-sm text-green-600 flex items-center gap-1.5">
          <CheckCircle className="w-4 h-4" />
          Guardado.
        </p>
      )}

      <div>
        <Button type="submit" disabled={isPending}>
          {isPending ? "Guardando..." : "Guardar clubes y preguntas"}
        </Button>
      </div>
    </form>
  );
}
