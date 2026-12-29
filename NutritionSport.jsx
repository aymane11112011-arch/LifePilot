import React, { useState } from "react";
import { useProfileStorage } from "./useProfileStorage";

const MEAL_PLANS = {
  prise_muscle: {
    label: "Prise de muscle",
    calories: "~2 700 kcal",
    macros: "175g protéines • 320g glucides • 75g lipides",
    days: [
      {
        day: "Jour 1 — Force Haut du corps",
        meals: [
          "Petit-déj : Flocons d'avoine (90g), whey/yaourt grec, banane, beurre de cacahuète",
          "Déjeuner : Riz basmati, poulet (180g), brocolis, huile d'olive",
          "Collation : Pain complet, fromage blanc ou œufs durs, amandes",
          "Dîner : Saumon ou cabillaud (180g), patate douce, haricots verts",
        ],
        workout: "Développé couché 4×8, Rowing barre 4×10, Élévations latérales 4×15, Gainage 3×45s",
      },
      {
        day: "Jour 2 — Jambes & Core",
        meals: [
          "Petit-déj : 3 œufs + 2 blancs, pain complet, fruits rouges",
          "Déjeuner : Pâtes semi-complètes, bœuf 5% (180g), coulis tomate",
          "Collation : Smoothie lait/boisson végétale, flocons d'avoine, compote",
          "Dîner : Dinde (180g), pommes de terre vapeur, salade verte",
        ],
        workout: "Squat 4×8, Soulevé de terre roumain 3×10, Fentes 3×12/jambe, Mollets 4×15",
      },
    ],
  },
  seche: {
    label: "Sèche / Définition",
    calories: "~2 100 kcal",
    macros: "180g protéines • 190g glucides • 60g lipides",
    days: [
      {
        day: "Jour 1 — Full Body + Cardio",
        meals: [
          "Petit-déj : Skyr/fromage blanc 0%, flocons d'avoine (50g), myrtilles",
          "Déjeuner : Blanc de poulet (180g), quinoa (120g cuit), légumes grillés",
          "Collation : Pomme + poignée de noix ou shaker protéiné",
          "Dîner : Colin/thon (180g), courgettes, 1 c.à.s. huile d'olive",
        ],
        workout: "Circuit 4 tours : Pompes 12, Goblet squat 15, Tirage 12, Burpees 10 + 15 min cardio",
      },
      {
        day: "Jour 2 — HIIT & Mobilité",
        meals: [
          "Petit-déj : Omelette 3 œufs, épinards, 1 tranche pain complet",
          "Déjeuner : Crevettes ou tofu (180g), riz (120g cuit), asperges",
          "Collation : Yaourt nature + graines de chia",
          "Dîner : Dinde (170g), haricots verts, salade",
        ],
        workout: "HIIT 20 min (30s effort / 30s repos) + 10 min étirements",
      },
    ],
  },
  endurance: {
    label: "Endurance / Cardio",
    calories: "~2 450 kcal",
    macros: "140g protéines • 340g glucides • 60g lipides",
    days: [
      {
        day: "Jour 1 — Sortie longue",
        meals: [
          "Petit-déj : Bowl avoine (100g), miel, banane, graines",
          "Déjeuner : Riz (220g cuit), poulet (150g), carottes",
          "Collation : Dattes + barres céréales maison ou compote",
          "Dîner : Pâtes (200g cuit), poisson blanc (160g), légumes",
        ],
        workout: "45–60 min footing endurance fondamentale (zone 2) + renforcement chevilles",
      },
      {
        day: "Jour 2 — Fractionné",
        meals: [
          "Petit-déj : Pain complet, confiture/miel, fromage frais",
          "Déjeuner : Patate douce, dinde (160g), salade composée",
          "Collation : Banane + yaourt à boire",
          "Dîner : Cabillaud (170g), semoule, ratatouille",
        ],
        workout: "Échauffement 15 min, 8×(400m rapide / 200m trot), retour au calme 10 min",
      },
    ],
  },
};

export default function NutritionSport({ onEarnXp = () => {} }) {
  const [goal, setGoal] = useProfileStorage("nutrition_goal", "prise_muscle");
  const [completedDays, setCompletedDays] = useProfileStorage("nutrition_completed", {});
  const [waterGlasses, setWaterGlasses] = useProfileStorage("nutrition_water", 0);
  const [feedback, setFeedback] = useState("");

  const plan = MEAL_PLANS[goal] || MEAL_PLANS.prise_muscle;
  const todayKey = new Date().toISOString().slice(0, 10);

  const toggleDayDone = (dayLabel) => {
    const key = `${todayKey}_${goal}_${dayLabel}`;
    const alreadyDone = Boolean(completedDays[key]);
    setCompletedDays((prev) => ({ ...prev, [key]: !alreadyDone }));
    if (!alreadyDone) {
      onEarnXp(45, `Programme validé : ${dayLabel}`);
      setFeedback("+45 XP ajoutés pour ta séance & nutrition !");
    }
  };

  const addWater = () => {
    const next = waterGlasses + 1;
    setWaterGlasses(next);
    if (next <= 8) {
      onEarnXp(10, "Hydratation (+1 verre)");
      setFeedback(`Hydratation : ${next}/8 verres (+10 XP)`);
    }
  };

  return (
    <section style={{ display: "grid", gap: 18 }}>
      <div>
        <h2 style={{ margin: "0 0 6px" }}>Nutrition & Sport</h2>
        <p style={{ margin: 0, opacity: 0.8 }}>
          Objectif : <strong>{plan.label}</strong> • {plan.calories} • {plan.macros}
        </p>
      </div>

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
        {Object.entries(MEAL_PLANS).map(([key, item]) => (
          <button
            key={key}
            type="button"
            onClick={() => setGoal(key)}
            style={{
              padding: "8px 14px",
              borderRadius: 10,
              border: goal === key ? "2px solid #6366f1" : "1px solid #cbd5e1",
              fontWeight: goal === key ? 700 : 500,
              cursor: "pointer",
            }}
          >
            {item.label}
          </button>
        ))}

        <button type="button" onClick={addWater} style={{ marginLeft: "auto", padding: "8px 14px", borderRadius: 10 }}>
          💧 Eau : {waterGlasses}/8 verres (+10 XP)
        </button>
      </div>

      {feedback && (
        <div style={{ padding: 10, borderRadius: 10, background: "rgba(34, 197, 94, 0.14)" }}>
          {feedback}
        </div>
      )}

      <div style={{ display: "grid", gap: 14 }}>
        {plan.days.map((entry) => {
          const key = `${todayKey}_${goal}_${entry.day}`;
          const isDone = Boolean(completedDays[key]);
          return (
            <div
              key={entry.day}
              style={{
                padding: 16,
                borderRadius: 14,
                border: "1px solid rgba(148, 163, 184, 0.28)",
                display: "grid",
                gap: 10,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
                <h3 style={{ margin: 0 }}>{entry.day}</h3>
                <button type="button" onClick={() => toggleDayDone(entry.day)}>
                  {isDone ? "✅ Validé aujourd'hui" : "Valider repas + sport (+45 XP)"}
                </button>
              </div>

              <div>
                <strong>Repas :</strong>
                <ul style={{ margin: "6px 0 0", paddingLeft: 20 }}>
                  {entry.meals.map((meal) => (
                    <li key={meal}>{meal}</li>
                  ))}
                </ul>
              </div>

              <div>
                <strong>Programme sportif :</strong> {entry.workout}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
