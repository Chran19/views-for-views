"use client";

import { useState } from "react";
import ToolLayout from "@/components/ToolLayout";

export default function CompoundInterestCalculatorPage() {
  const [principal, setPrincipal] = useState("");
  const [monthlyContribution, setMonthlyContribution] = useState("");
  const [rate, setRate] = useState("");
  const [years, setYears] = useState("");
  const [frequency, setFrequency] = useState<"1" | "2" | "4" | "12" | "365">("12");
  
  const [result, setResult] = useState<{
    futureValue: number;
    totalContributions: number;
    totalInterest: number;
  } | null>(null);

  const calculate = () => {
    const p = parseFloat(principal) || 0;
    const pmt = parseFloat(monthlyContribution) || 0;
    const r = parseFloat(rate);
    const t = parseFloat(years);
    const n = parseInt(frequency, 10);

    if (isNaN(r) || isNaN(t) || r < 0 || t <= 0) {
      return;
    }

    const ratePerPeriod = r / 100 / n;
    const periods = n * t;
    const months = t * 12;

    // Compound interest on principal
    let futureValue = p * Math.pow(1 + ratePerPeriod, periods);

    // Compound interest on monthly contributions
    // We assume contributions are made at the end of each month
    if (pmt > 0) {
      // If compounding is monthly, the formula is simple
      if (n === 12) {
        futureValue += pmt * ((Math.pow(1 + ratePerPeriod, periods) - 1) / ratePerPeriod);
      } else {
        // Approximate for other compounding frequencies by breaking it down month by month
        // Alternatively, use standard formula for PMT with different compound frequency
        // Effective annual rate
        const effectiveAnnualRate = Math.pow(1 + ratePerPeriod, n) - 1;
        const effectiveMonthlyRate = Math.pow(1 + effectiveAnnualRate, 1/12) - 1;
        
        if (effectiveMonthlyRate > 0) {
           futureValue += pmt * ((Math.pow(1 + effectiveMonthlyRate, months) - 1) / effectiveMonthlyRate);
        } else {
           futureValue += pmt * months;
        }
      }
    }

    const totalContributions = p + (pmt * months);
    const totalInterest = futureValue - totalContributions;

    setResult({
      futureValue,
      totalContributions,
      totalInterest,
    });
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  };

  return (
    <ToolLayout
      title="Compound Interest Calculator"
      description="Calculate how your money can grow over time with compound interest. See the magic of compounding on your investments."
      slug="compound-interest-calculator"
      howToUse={[
        "Enter your initial investment (Principal amount).",
        "Enter any regular monthly contributions you plan to make.",
        "Enter the estimated annual interest rate (%).",
        "Enter the number of years you plan to let the money grow.",
        "Select the compounding frequency (how often interest is applied).",
        "Click 'Calculate' to see your projected future value and total interest earned.",
      ]}
      features={[
        "Calculate the future value of your investments",
        "Factor in regular monthly contributions",
        "Support for different compounding frequencies (Daily, Monthly, Annually, etc.)",
        "See exactly how much of your final balance comes from interest",
        "Works completely offline and is 100% free",
      ]}
      faqs={[
        {
          question: "What is Compound Interest?",
          answer: "Compound interest is the interest on a deposit calculated based on both the initial principal and the accumulated interest from previous periods. Basically, it's 'interest on interest', which makes your wealth grow at an accelerating rate.",
        },
        {
          question: "How does compounding frequency affect my returns?",
          answer: "The more frequently interest is compounded, the higher your returns will be. For example, daily compounding will yield slightly more than monthly compounding, and monthly yields more than annual compounding, assuming the same interest rate.",
        },
        {
          question: "What is a good estimated interest rate?",
          answer: "Historically, the stock market (like the S&P 500) has returned an average of 7-10% annually over long periods. High-yield savings accounts typically offer 3-5%, while CDs and bonds might offer 4-6%.",
        }
      ]}
    >
      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="principal" className="mb-1 block text-sm font-medium text-muted-foreground">
            Initial Investment
          </label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-muted-foreground">$</span>
            <input
              id="principal"
              type="number"
              value={principal}
              onChange={(e) => setPrincipal(e.target.value)}
              placeholder="e.g., 10000"
              className="w-full rounded-xl border border-input-border bg-input py-3 pl-8 pr-4 text-lg text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label htmlFor="monthlyContribution" className="mb-1 block text-sm font-medium text-muted-foreground">
            Monthly Contribution
          </label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-muted-foreground">$</span>
            <input
              id="monthlyContribution"
              type="number"
              value={monthlyContribution}
              onChange={(e) => setMonthlyContribution(e.target.value)}
              placeholder="e.g., 500"
              className="w-full rounded-xl border border-input-border bg-input py-3 pl-8 pr-4 text-lg text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label htmlFor="rate" className="mb-1 block text-sm font-medium text-muted-foreground">
            Estimated Annual Interest Rate (%)
          </label>
          <input
            id="rate"
            type="number"
            value={rate}
            onChange={(e) => setRate(e.target.value)}
            placeholder="e.g., 7"
            className="w-full rounded-xl border border-input-border bg-input px-4 py-3 text-lg text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label htmlFor="years" className="mb-1 block text-sm font-medium text-muted-foreground">
              Years to Grow
            </label>
            <input
              id="years"
              type="number"
              value={years}
              onChange={(e) => setYears(e.target.value)}
              placeholder="e.g., 10"
              className="w-full rounded-xl border border-input-border bg-input px-4 py-3 text-lg text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="frequency" className="mb-1 block text-sm font-medium text-muted-foreground">
              Compound Freq
            </label>
            <select
              id="frequency"
              value={frequency}
              onChange={(e) => setFrequency(e.target.value as any)}
              className="w-full rounded-xl border border-input-border bg-input px-4 py-3 text-lg text-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
            >
              <option value="1">Annually</option>
              <option value="2">Semi-Annually</option>
              <option value="4">Quarterly</option>
              <option value="12">Monthly</option>
              <option value="365">Daily</option>
            </select>
          </div>
        </div>
      </div>

      <button
        onClick={calculate}
        className="mb-8 w-full rounded-xl bg-primary px-6 py-3.5 text-lg font-bold text-primary-foreground hover:bg-primary-hover sm:w-auto"
      >
        Calculate Returns
      </button>

      {result && (
        <div className="rounded-xl border border-border bg-card p-6 shadow-sm overflow-hidden">
          <div className="grid gap-6 sm:grid-cols-2">
            <div className="text-center sm:col-span-2 pb-6 border-b border-border">
              <p className="text-sm font-medium text-muted-foreground mb-1">Total Future Value</p>
              <p className="text-4xl sm:text-5xl font-extrabold text-primary">{formatCurrency(result.futureValue)}</p>
            </div>
            
            <div className="rounded-xl bg-muted p-4 text-center">
              <p className="text-sm font-medium text-muted-foreground mb-1">Total Principal Contributions</p>
              <p className="text-2xl font-bold text-foreground">{formatCurrency(result.totalContributions)}</p>
            </div>
            
            <div className="rounded-xl bg-green-500/10 p-4 text-center">
              <p className="text-sm font-medium text-muted-foreground mb-1">Total Interest Earned</p>
              <p className="text-2xl font-bold text-green-500">{formatCurrency(result.totalInterest)}</p>
            </div>
          </div>
        </div>
      )}
    </ToolLayout>
  );
}
