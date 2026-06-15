"use client";

import { useState } from "react";
import ToolLayout from "@/components/ToolLayout";

type Unit = "metric" | "imperial";

const BMI_CATEGORIES = [
  { label: "Underweight", range: "< 18.5", color: "text-blue-500", min: 0, max: 18.5 },
  { label: "Normal", range: "18.5 – 24.9", color: "text-success", min: 18.5, max: 25 },
  { label: "Overweight", range: "25 – 29.9", color: "text-warning", min: 25, max: 30 },
  { label: "Obese", range: "≥ 30", color: "text-danger", min: 30, max: 100 },
];

export default function BmiCalculatorPage() {
  const [unit, setUnit] = useState<Unit>("metric");
  const [heightCm, setHeightCm] = useState("");
  const [weightKg, setWeightKg] = useState("");
  const [heightFt, setHeightFt] = useState("");
  const [heightIn, setHeightIn] = useState("");
  const [weightLbs, setWeightLbs] = useState("");
  const [bmi, setBmi] = useState<number | null>(null);

  const calculate = () => {
    let h: number, w: number;

    if (unit === "metric") {
      h = parseFloat(heightCm) / 100; // cm to meters
      w = parseFloat(weightKg);
    } else {
      const totalInches = parseFloat(heightFt) * 12 + (parseFloat(heightIn) || 0);
      h = totalInches * 0.0254; // inches to meters
      w = parseFloat(weightLbs) * 0.453592; // lbs to kg
    }

    if (!h || !w || h <= 0 || w <= 0) return;

    const result = w / (h * h);
    setBmi(Math.round(result * 10) / 10);
  };

  const getCategory = (val: number) => {
    return BMI_CATEGORIES.find((c) => val >= c.min && val < c.max) || BMI_CATEGORIES[3];
  };

  const getHealthyWeight = () => {
    let h: number;
    if (unit === "metric") {
      h = parseFloat(heightCm) / 100;
    } else {
      const totalInches = parseFloat(heightFt) * 12 + (parseFloat(heightIn) || 0);
      h = totalInches * 0.0254;
    }
    if (!h || h <= 0) return null;

    const minWeight = 18.5 * h * h;
    const maxWeight = 24.9 * h * h;

    if (unit === "metric") {
      return `${minWeight.toFixed(1)} – ${maxWeight.toFixed(1)} kg`;
    }
    return `${(minWeight * 2.20462).toFixed(1)} – ${(maxWeight * 2.20462).toFixed(1)} lbs`;
  };

  const category = bmi ? getCategory(bmi) : null;
  const gaugePercent = bmi ? Math.min(100, (bmi / 40) * 100) : 0;

  return (
    <ToolLayout
      title="BMI Calculator"
      description="Calculate your Body Mass Index (BMI) with metric or imperial units. Get your BMI category and healthy weight range."
      slug="bmi-calculator"
      howToUse={[
        "Select your preferred measurement system: Metric (kg/cm) or Imperial (lbs/ft).",
        "Enter your current height accurately. For Metric, use centimeters. For Imperial, use feet and inches.",
        "Enter your current weight. For Metric, use kilograms. For Imperial, use pounds.",
        "Click the 'Calculate BMI' button to instantly process your inputs.",
        "Review your numerical BMI score displayed in the results box.",
        "Check the visual gauge to see where you fall on the World Health Organization (WHO) BMI scale.",
        "Review the calculated 'Healthy Weight' range specific to your exact height.",
      ]}
      features={[
        "Seamlessly toggle between Metric (kg/cm) and Imperial (lbs/ft) units",
        "Accurate Body Mass Index calculation based on standard WHO formulas",
        "Instant categorization (Underweight, Normal, Overweight, Obese)",
        "Visual color-coded gauge indicating where you sit on the spectrum",
        "Calculates your ideal, healthy weight range based on your specific height",
        "Includes a reference chart for all standard BMI categories",
        "Works completely offline - no internet connection required after loading",
        "100% Privacy guaranteed - your height and weight data never leaves your device",
      ]}
      faqs={[
        {
          question: "What is BMI and how is it calculated?",
          answer:
            "BMI (Body Mass Index) is a screening tool that estimates body fat based on height and weight. The formula is your weight in kilograms divided by your height in meters squared (kg/m²). For imperial units, it's weight (lb) divided by height (in) squared, multiplied by 703.",
        },
        {
          question: "What are the standard BMI categories?",
          answer:
            "According to the World Health Organization (WHO), the standard categories for adults are: Underweight (less than 18.5), Normal/Healthy Weight (18.5 to 24.9), Overweight (25.0 to 29.9), and Obese (30.0 and above).",
        },
        {
          question: "Are BMI calculators completely accurate?",
          answer:
            "BMI is a reliable general screening tool for populations, but it has limitations for individuals. It does not distinguish between muscle mass and fat mass. Therefore, highly muscular athletes may be classified as 'overweight' despite having very low body fat.",
        },
        {
          question: "Is BMI the same for adults, children, and teens?",
          answer:
            "No. This calculator uses the standard adult formula (ages 20+). For children and teenagers (ages 2–19), BMI must be calculated using age and sex-specific percentiles because their body fat changes significantly as they grow.",
        },
        {
          question: "Does high muscle mass affect BMI results?",
          answer:
            "Yes, significantly. Because muscle is denser than fat, muscular individuals often weigh more, leading to a higher BMI. If you lift weights or are an athlete, you should use body fat percentage calipers or DEXA scans rather than relying solely on BMI.",
        },
        {
          question: "Is a BMI result considered medical advice?",
          answer:
            "No. Our BMI calculator is for informational and educational purposes only. It is not a diagnostic tool. Always consult a doctor or a certified nutritionist for a comprehensive health and body composition assessment.",
        },
      ]}
    >
      {/* Unit Toggle */}
      <div className="mb-6 flex rounded-xl border border-border bg-surface p-1">
        <button
          onClick={() => setUnit("metric")}
          className={`flex-1 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors ${
            unit === "metric"
              ? "bg-primary text-primary-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Metric (kg/cm)
        </button>
        <button
          onClick={() => setUnit("imperial")}
          className={`flex-1 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors ${
            unit === "imperial"
              ? "bg-primary text-primary-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Imperial (lbs/ft)
        </button>
      </div>

      {/* Inputs */}
      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        {unit === "metric" ? (
          <>
            <div>
              <label htmlFor="height-cm" className="mb-1 block text-sm font-medium text-muted-foreground">
                Height (cm)
              </label>
              <input
                id="height-cm"
                type="number"
                value={heightCm}
                onChange={(e) => setHeightCm(e.target.value)}
                placeholder="e.g., 175"
                className="w-full rounded-xl border border-input-border bg-input px-4 py-3 text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="weight-kg" className="mb-1 block text-sm font-medium text-muted-foreground">
                Weight (kg)
              </label>
              <input
                id="weight-kg"
                type="number"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                placeholder="e.g., 70"
                className="w-full rounded-xl border border-input-border bg-input px-4 py-3 text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
              />
            </div>
          </>
        ) : (
          <>
            <div>
              <label className="mb-1 block text-sm font-medium text-muted-foreground">
                Height
              </label>
              <div className="flex gap-2">
                <input
                  type="number"
                  value={heightFt}
                  onChange={(e) => setHeightFt(e.target.value)}
                  placeholder="Feet"
                  className="w-full rounded-xl border border-input-border bg-input px-4 py-3 text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
                  id="height-ft"
                />
                <input
                  type="number"
                  value={heightIn}
                  onChange={(e) => setHeightIn(e.target.value)}
                  placeholder="Inches"
                  className="w-full rounded-xl border border-input-border bg-input px-4 py-3 text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
                  id="height-in"
                />
              </div>
            </div>
            <div>
              <label htmlFor="weight-lbs" className="mb-1 block text-sm font-medium text-muted-foreground">
                Weight (lbs)
              </label>
              <input
                id="weight-lbs"
                type="number"
                value={weightLbs}
                onChange={(e) => setWeightLbs(e.target.value)}
                placeholder="e.g., 154"
                className="w-full rounded-xl border border-input-border bg-input px-4 py-3 text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
              />
            </div>
          </>
        )}
      </div>

      <button
        onClick={calculate}
        className="mb-6 w-full rounded-xl bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:bg-primary-hover sm:w-auto"
        id="calculate-bmi"
      >
        Calculate BMI
      </button>

      {/* Result */}
      {bmi !== null && category && (
        <div className="space-y-4">
          <div className="rounded-xl bg-gradient-to-r from-primary/10 to-accent/10 p-6 text-center">
            <div className="mb-1 text-sm text-muted-foreground">Your BMI</div>
            <div className={`text-5xl font-bold ${category.color}`}>{bmi}</div>
            <div className={`mt-1 text-lg font-semibold ${category.color}`}>
              {category.label}
            </div>
          </div>

          {/* Gauge */}
          <div className="rounded-xl border border-border bg-surface p-4">
            <div className="mb-2 h-4 w-full overflow-hidden rounded-full bg-gradient-to-r from-blue-400 via-green-400 via-yellow-400 to-red-500">
              <div
                className="relative h-full"
                style={{ width: `${gaugePercent}%` }}
              >
                <div className="absolute right-0 top-1/2 h-6 w-1.5 -translate-y-1/2 rounded-full bg-foreground shadow-md" />
              </div>
            </div>
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Underweight</span>
              <span>Normal</span>
              <span>Overweight</span>
              <span>Obese</span>
            </div>
          </div>

          {/* Healthy Weight */}
          {getHealthyWeight() && (
            <div className="rounded-xl border border-border bg-surface p-4 text-center">
              <div className="text-sm text-muted-foreground">
                Healthy weight for your height
              </div>
              <div className="mt-1 text-lg font-semibold text-success">
                {getHealthyWeight()}
              </div>
            </div>
          )}

          {/* Category Table */}
          <div className="overflow-hidden rounded-xl border border-border">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-muted">
                  <th className="px-4 py-2 text-left font-medium text-muted-foreground">
                    Category
                  </th>
                  <th className="px-4 py-2 text-left font-medium text-muted-foreground">
                    BMI Range
                  </th>
                </tr>
              </thead>
              <tbody>
                {BMI_CATEGORIES.map((cat) => (
                  <tr
                    key={cat.label}
                    className={`border-t border-border ${
                      category.label === cat.label ? "bg-primary/5" : ""
                    }`}
                  >
                    <td className={`px-4 py-2 font-medium ${cat.color}`}>
                      {category.label === cat.label ? "→ " : ""}
                      {cat.label}
                    </td>
                    <td className="px-4 py-2 text-muted-foreground">
                      {cat.range}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </ToolLayout>
  );
}
