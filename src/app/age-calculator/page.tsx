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
        "Click the date input field to open the native calendar picker on your device.",
        "Select your exact date of birth (Year, Month, and Day).",
        "Click the 'Calculate Age' button to process the dates instantly.",
        "View your chronological age broken down into years, months, and days.",
        "Check the statistics grid to see your total days lived, total weeks, and total months.",
        "Look at the countdown to see exactly how many days are left until your next birthday.",
        "Find out your astrological Zodiac sign and fun trivia like your age in 'Dog Years'.",
      ]}
      features={[
        "Calculates exact chronological age in years, months, and days",
        "Accounts for complex date math including leap years and varying month lengths",
        "Calculates total elapsed days, weeks, and months since birth",
        "Displays the day of the week you were born on (e.g., Monday, Tuesday)",
        "Live countdown timer indicating exact days until your next birthday",
        "Automatic Western Zodiac sign detection with emoji representation",
        "Calculates your approximate age in 'Dog Years' (1 human year = 7 dog years)",
        "100% Privacy guaranteed - date processing happens locally in your browser",
        "No servers involved, meaning your birth date is never recorded or tracked",
      ]}
      faqs={[
        {
          question: "How do I calculate my exact age?",
          answer:
            "To calculate your exact age, our tool compares your date of birth with today's current date. It subtracts the years, then adjusts for the exact months and days, taking into account varying month lengths (like February's 28 days) and leap years.",
        },
        {
          question: "Does the age calculator account for leap years?",
          answer:
            "Yes! The calculation uses standard chronological time mapping. It perfectly accounts for leap years, meaning every extra February 29th you have lived through is accurately counted in your 'Total Days' metric.",
        },
        {
          question: "What is the difference between my chronological age and my biological age?",
          answer:
            "Chronological age is the exact amount of time you have been alive since birth, which is what this calculator measures. Biological age (or physiological age) refers to how your cells and body function compared to average populations, which can be influenced by diet, exercise, and genetics.",
        },
        {
          question: "How do you calculate age as of a specific date?",
          answer:
            "Currently, this calculator compares your birth date against today's real-time date automatically. It is perfect for answering 'How old am I today?'.",
        },
        {
          question: "Is my birth date saved or sent to a server?",
          answer:
            "Absolutely not. Dates of birth are considered sensitive personal data. This tool processes the calculation entirely on your device using Client-Side JavaScript. We do not store, track, or transmit your birth date anywhere.",
        },
        {
          question: "How is the zodiac sign determined?",
          answer:
            "Your zodiac sign is determined strictly by your birth month and day, based on the traditional Western astrological calendar (e.g., Aries, Taurus, Gemini).",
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
