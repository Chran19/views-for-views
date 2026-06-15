"use client";

import { useState } from "react";
import ToolLayout from "@/components/ToolLayout";

const ZODIAC_SIGNS = [
  { sign: "Capricorn", emoji: "♑", start: [1, 1], end: [1, 19] },
  { sign: "Aquarius", emoji: "♒", start: [1, 20], end: [2, 18] },
  { sign: "Pisces", emoji: "♓", start: [2, 19], end: [3, 20] },
  { sign: "Aries", emoji: "♈", start: [3, 21], end: [4, 19] },
  { sign: "Taurus", emoji: "♉", start: [4, 20], end: [5, 20] },
  { sign: "Gemini", emoji: "♊", start: [5, 21], end: [6, 20] },
  { sign: "Cancer", emoji: "♋", start: [6, 21], end: [7, 22] },
  { sign: "Leo", emoji: "♌", start: [7, 23], end: [8, 22] },
  { sign: "Virgo", emoji: "♍", start: [8, 23], end: [9, 22] },
  { sign: "Libra", emoji: "♎", start: [9, 23], end: [10, 22] },
  { sign: "Scorpio", emoji: "♏", start: [10, 23], end: [11, 21] },
  { sign: "Sagittarius", emoji: "♐", start: [11, 22], end: [12, 21] },
  { sign: "Capricorn", emoji: "♑", start: [12, 22], end: [12, 31] },
];

function getZodiac(month: number, day: number) {
  for (const z of ZODIAC_SIGNS) {
    const afterStart =
      month > z.start[0] || (month === z.start[0] && day >= z.start[1]);
    const beforeEnd =
      month < z.end[0] || (month === z.end[0] && day <= z.end[1]);
    if (afterStart && beforeEnd) return z;
  }
  return ZODIAC_SIGNS[0];
}

function getDayName(date: Date): string {
  return date.toLocaleDateString("en-US", { weekday: "long" });
}

export default function AgeCalculatorPage() {
  const [birthDate, setBirthDate] = useState("");
  const [result, setResult] = useState<{
    years: number;
    months: number;
    days: number;
    totalDays: number;
    totalWeeks: number;
    totalMonths: number;
    dayOfBirth: string;
    nextBirthday: number;
    zodiac: { sign: string; emoji: string };
    dogYears: number;
  } | null>(null);

  const calculate = () => {
    if (!birthDate) return;

    const birth = new Date(birthDate);
    const today = new Date();

    if (birth > today) return;

    // Calculate years, months, days
    let years = today.getFullYear() - birth.getFullYear();
    let months = today.getMonth() - birth.getMonth();
    let days = today.getDate() - birth.getDate();

    if (days < 0) {
      months--;
      const prevMonth = new Date(today.getFullYear(), today.getMonth(), 0);
      days += prevMonth.getDate();
    }
    if (months < 0) {
      years--;
      months += 12;
    }

    const totalDays = Math.floor(
      (today.getTime() - birth.getTime()) / (1000 * 60 * 60 * 24)
    );
    const totalWeeks = Math.floor(totalDays / 7);
    const totalMonths = years * 12 + months;

    // Next birthday
    let nextBday = new Date(
      today.getFullYear(),
      birth.getMonth(),
      birth.getDate()
    );
    if (nextBday <= today) {
      nextBday = new Date(
        today.getFullYear() + 1,
        birth.getMonth(),
        birth.getDate()
      );
    }
    const nextBirthday = Math.ceil(
      (nextBday.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
    );

    const zodiac = getZodiac(birth.getMonth() + 1, birth.getDate());
    
    // Simplistic dog years calculation (1 human year = 7 dog years, though early years are actually faster)
    const dogYears = parseFloat(((years * 365 + months * 30 + days) / 365 * 7).toFixed(1));

    setResult({
      years,
      months,
      days,
      totalDays,
      totalWeeks,
      totalMonths,
      dayOfBirth: getDayName(birth),
      nextBirthday,
      zodiac,
      dogYears,
    });
  };

  return (
    <ToolLayout
      title="Age Calculator"
      description="Calculate your exact age in years, months, and days. Find out your next birthday countdown, day of birth, and zodiac sign."
      slug="age-calculator"
      howToUse={[
        "Enter your date of birth using the date picker.",
        "Click 'Calculate Age' to see your results.",
        "View your exact age, total days lived, and more.",
        "Check your zodiac sign and next birthday countdown.",
      ]}
      features={[
        "Exact age in years, months, and days",
        "Total days and weeks lived",
        "Day of birth (e.g., Monday)",
        "Next birthday countdown",
        "Zodiac sign detection",
        "Works completely offline",
        "No data sent anywhere",
        "Instant calculation",
      ]}
      faqs={[
        {
          question: "How is the age calculated?",
          answer:
            "Age is calculated by comparing your date of birth with today's date, accounting for varying month lengths and leap years.",
        },
        {
          question: "Does this account for leap years?",
          answer:
            "Yes! The calculation uses JavaScript's Date object which correctly handles leap years and varying month lengths.",
        },
        {
          question: "How is the zodiac sign determined?",
          answer:
            "Your zodiac sign is determined by your birth month and day, based on the traditional Western zodiac date ranges.",
        },
        {
          question: "What is the reading time based on?",
          answer:
            "Reading time is based on the average adult reading speed of approximately 225 words per minute.",
        },
      ]}
    >
      {/* Input */}
      <div className="mb-6 flex flex-col items-center gap-4 sm:flex-row">
        <div className="w-full sm:w-auto">
          <label
            htmlFor="birth-date"
            className="mb-1 block text-sm font-medium text-muted-foreground"
          >
            Date of Birth
          </label>
          <input
            id="birth-date"
            type="date"
            value={birthDate}
            onChange={(e) => setBirthDate(e.target.value)}
            max={new Date().toISOString().split("T")[0]}
            className="w-full rounded-xl border border-input-border bg-input px-4 py-3 text-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none sm:w-64"
          />
        </div>
        <button
          onClick={calculate}
          className="mt-auto rounded-xl bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:bg-primary-hover"
          id="calculate-age"
        >
          Calculate Age
        </button>
      </div>

      {/* Results */}
      {result && (
        <div className="space-y-4">
          {/* Main Age Display */}
          <div className="rounded-xl bg-gradient-to-r from-primary/10 to-accent/10 p-6 text-center">
            <div className="text-4xl font-bold text-foreground sm:text-5xl">
              <span className="text-primary">{result.years}</span> years{" "}
              <span className="text-accent">{result.months}</span> months{" "}
              <span className="text-success">{result.days}</span> days
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            <div className="rounded-xl border border-border bg-surface p-4 text-center">
              <div className="text-2xl font-bold text-primary">
                {result.totalDays.toLocaleString()}
              </div>
              <div className="text-xs text-muted-foreground">Total Days</div>
            </div>
            <div className="rounded-xl border border-border bg-surface p-4 text-center">
              <div className="text-2xl font-bold text-accent">
                {result.totalWeeks.toLocaleString()}
              </div>
              <div className="text-xs text-muted-foreground">Total Weeks</div>
            </div>
            <div className="rounded-xl border border-border bg-surface p-4 text-center">
              <div className="text-2xl font-bold text-success">
                {result.totalMonths}
              </div>
              <div className="text-xs text-muted-foreground">Total Months</div>
            </div>
            <div className="rounded-xl border border-border bg-surface p-4 text-center">
              <div className="text-2xl font-bold text-foreground">
                {result.dayOfBirth}
              </div>
              <div className="text-xs text-muted-foreground">Born on</div>
            </div>
            <div className="rounded-xl border border-border bg-surface p-4 text-center">
              <div className="text-2xl font-bold text-warning">
                {result.nextBirthday}
              </div>
              <div className="text-xs text-muted-foreground">
                Days to Birthday 🎂
              </div>
            </div>
            <div className="rounded-xl border border-border bg-surface p-4 text-center">
              <div className="text-2xl font-bold text-orange-500">
                {result.dogYears}
              </div>
              <div className="text-xs text-muted-foreground">
                Dog Years 🐶
              </div>
            </div>
          </div>

          {/* Zodiac */}
          <div className="flex items-center justify-center gap-3 rounded-xl border border-border bg-surface p-4">
            <span className="text-3xl">{result.zodiac.emoji}</span>
            <div>
              <div className="font-semibold text-foreground">
                {result.zodiac.sign}
              </div>
              <div className="text-sm text-muted-foreground">
                Your Zodiac Sign
              </div>
            </div>
          </div>
        </div>
      )}
    </ToolLayout>
  );
}
