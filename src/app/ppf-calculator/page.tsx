"use client";

import React, { useState, useEffect } from "react";
import ToolLayout from "@/components/ToolLayout";

export default function PpfCalculatorTool() {
  const [yearlyInvestment, setYearlyInvestment] = useState(150000);
  const [interestRate, setInterestRate] = useState(7.1); // Fixed rate by govt mostly, but allow editing
  const [duration, setDuration] = useState(15); // Default 15 years

  const [totalInvested, setTotalInvested] = useState(0);
  const [totalInterest, setTotalInterest] = useState(0);
  const [maturityValue, setMaturityValue] = useState(0);
  
  const [schedule, setSchedule] = useState<any[]>([]);

  useEffect(() => {
    calculatePPF();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [yearlyInvestment, interestRate, duration]);

  const calculatePPF = () => {
    let balance = 0;
    const tableData = [];
    
    // In PPF, interest is calculated monthly but credited annually.
    // Assuming investment is made at the start of the year (April 1st - 5th) to maximize interest
    // so interest applies to the entire year's deposit.
    
    for (let year = 1; year <= duration; year++) {
      const openingBalance = balance;
      const deposit = yearlyInvestment;
      
      // Interest on (Opening Balance + Deposit)
      // Actual PPF calculates on lowest balance between 5th and end of month.
      // This is the maximum return scenario.
      const interestEarned = (openingBalance + deposit) * (interestRate / 100);
      
      balance = openingBalance + deposit + interestEarned;

      tableData.push({
        year,
        openingBalance,
        deposit,
        interestEarned,
        closingBalance: balance
      });
    }

    setSchedule(tableData);
    setTotalInvested(yearlyInvestment * duration);
    setTotalInterest(balance - (yearlyInvestment * duration));
    setMaturityValue(balance);
  };

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val);
  };

  return (
    <ToolLayout
      title="PPF Calculator"
      description="Calculate your Public Provident Fund (PPF) maturity value, interest earned, and yearly balances over 15 years. Plan your tax-free retirement corpus."
      slug="ppf-calculator"
      howToUse={[
        "Enter your Yearly Investment amount (Max ₹1.5 Lakhs under Section 80C).",
        "The current PPF Interest Rate is around 7.1%, but you can adjust it if it changes.",
        "Select your investment duration. PPF has a mandatory 15-year lock-in, which can be extended in blocks of 5 years.",
        "View the detailed year-by-year schedule below the summary."
      ]}
      features={[
        "Maximized return calculation (assuming investment before 5th April)",
        "Handles 15-year lock-in and 5-year block extensions",
        "Detailed year-by-year schedule of interest and closing balances",
        "Clean, responsive financial tables"
      ]}
      faqs={[
        {
          question: "What is PPF?",
          answer: "The Public Provident Fund (PPF) is a popular long-term saving scheme in India backed by the Government. It offers attractive interest rates and returns are completely tax-free."
        },
        {
          question: "What is the maximum and minimum deposit?",
          answer: "The minimum deposit is ₹500 per year, and the maximum is ₹1,500,000 (1.5 Lakhs) per financial year to claim tax benefits under Section 80C."
        }
      ]}
    >
      <div className="mx-auto max-w-5xl space-y-8">
        
        <div className="grid md:grid-cols-2 gap-8">
          
          {/* Inputs */}
          <div className="rounded-3xl border border-border bg-surface p-6 sm:p-8 shadow-sm space-y-6">
            <h3 className="font-semibold text-foreground border-b border-border pb-2">Investment Details</h3>
            
            <div>
              <div className="flex justify-between mb-2">
                <label className="text-sm font-medium text-foreground">Yearly Investment (₹)</label>
                <span className="text-sm font-bold text-primary">{formatCurrency(yearlyInvestment)}</span>
              </div>
              <input
                type="range"
                min="500"
                max="150000"
                step="500"
                value={yearlyInvestment}
                onChange={(e) => setYearlyInvestment(parseInt(e.target.value))}
                className="w-full accent-primary"
              />
              <div className="flex justify-between mt-1">
                <span className="text-xs text-muted-foreground">Min: ₹500</span>
                <span className="text-xs text-muted-foreground">Max: ₹1.5 Lakh</span>
              </div>
              <input
                type="number"
                min="500"
                max="150000"
                value={yearlyInvestment}
                onChange={(e) => setYearlyInvestment(parseInt(e.target.value) || 0)}
                className="w-full mt-3 rounded-xl border border-border bg-background px-4 py-2 font-medium focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <div className="flex justify-between mb-2">
                <label className="text-sm font-medium text-foreground">Time Period (Years)</label>
                <span className="text-sm font-bold text-primary">{duration} Yr</span>
              </div>
              <input
                type="range"
                min="15"
                max="50"
                step="5"
                value={duration}
                onChange={(e) => setDuration(parseInt(e.target.value))}
                className="w-full accent-primary"
              />
              <div className="flex justify-between mt-1">
                <span className="text-xs text-muted-foreground">Base: 15Y</span>
                <span className="text-xs text-muted-foreground">Blocks of 5Y</span>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Interest Rate (%)</label>
              <input
                type="number"
                min="1"
                max="15"
                step="0.1"
                value={interestRate}
                onChange={(e) => setInterestRate(parseFloat(e.target.value) || 0)}
                className="w-full rounded-xl border border-border bg-background py-3 px-4 font-bold text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
              <p className="text-xs text-muted-foreground mt-2">Historically fixed around 7.1% by Govt. of India.</p>
            </div>

          </div>

          {/* Result Summary */}
          <div className="rounded-3xl border border-border bg-surface p-6 sm:p-8 shadow-sm flex flex-col justify-center">
            
            <div className="space-y-6">
              <div className="flex justify-between items-center pb-4 border-b border-border/50">
                <span className="text-sm font-medium text-muted-foreground">Total Investment</span>
                <span className="font-mono font-bold text-foreground text-xl">{formatCurrency(totalInvested)}</span>
              </div>
              
              <div className="flex justify-between items-center pb-4 border-b border-border/50">
                <span className="text-sm font-medium text-success">Total Interest Earned</span>
                <span className="font-mono font-bold text-success text-xl">+{formatCurrency(totalInterest)}</span>
              </div>

              <div className="pt-4">
                <div className="text-sm font-bold text-primary uppercase tracking-wider mb-2">Maturity Value</div>
                <div className="text-5xl font-black text-primary break-all">{formatCurrency(maturityValue)}</div>
                <p className="text-xs font-medium text-muted-foreground mt-3 bg-muted p-2 rounded-lg inline-block">
                  All returns are Tax-Free under Section 10(10D)
                </p>
              </div>
            </div>

          </div>

        </div>

        {/* Schedule Table */}
        <div className="rounded-3xl border border-border bg-surface overflow-hidden shadow-sm">
          <div className="px-6 py-4 bg-muted/50 border-b border-border">
            <h3 className="font-semibold text-foreground">Year-by-Year Schedule</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-background border-b border-border">
                <tr>
                  <th className="px-6 py-4 font-medium">Year</th>
                  <th className="px-6 py-4 font-medium text-right">Opening Balance</th>
                  <th className="px-6 py-4 font-medium text-right">Deposit</th>
                  <th className="px-6 py-4 font-medium text-right">Interest</th>
                  <th className="px-6 py-4 font-medium text-right">Closing Balance</th>
                </tr>
              </thead>
              <tbody>
                {schedule.map((row) => (
                  <tr key={row.year} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                    <td className="px-6 py-4 font-medium text-foreground">Year {row.year}</td>
                    <td className="px-6 py-4 text-right font-mono text-muted-foreground">{formatCurrency(row.openingBalance)}</td>
                    <td className="px-6 py-4 text-right font-mono text-foreground">{formatCurrency(row.deposit)}</td>
                    <td className="px-6 py-4 text-right font-mono text-success">+{formatCurrency(row.interestEarned)}</td>
                    <td className="px-6 py-4 text-right font-mono font-bold text-primary">{formatCurrency(row.closingBalance)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </ToolLayout>
  );
}
