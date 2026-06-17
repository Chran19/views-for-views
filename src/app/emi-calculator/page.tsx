"use client";

import React, { useState, useEffect } from "react";
import ToolLayout from "@/components/ToolLayout";
import { Doughnut } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";

// Ensure Chart.js is registered (in case they load this page directly)
ChartJS.register(ArcElement, Tooltip, Legend);

export default function EmiCalculatorTool() {
  const [loanAmount, setLoanAmount] = useState(100000);
  const [interestRate, setInterestRate] = useState(8.5);
  const [loanTenureYears, setLoanTenureYears] = useState(10);
  
  const [emi, setEmi] = useState(0);
  const [totalInterest, setTotalInterest] = useState(0);
  const [totalPayment, setTotalPayment] = useState(0);

  useEffect(() => {
    calculateEmi();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loanAmount, interestRate, loanTenureYears]);

  const calculateEmi = () => {
    const p = loanAmount;
    const r = interestRate / 12 / 100;
    const n = loanTenureYears * 12;

    if (p <= 0 || r <= 0 || n <= 0) {
      setEmi(0);
      setTotalInterest(0);
      setTotalPayment(0);
      return;
    }

    // EMI = P x R x (1+R)^N / [(1+R)^N-1]
    const emiValue = (p * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
    const totalPmt = emiValue * n;
    const totalInt = totalPmt - p;

    setEmi(emiValue);
    setTotalPayment(totalPmt);
    setTotalInterest(totalInt);
  };

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(val);
  };

  return (
    <ToolLayout
      title="EMI Calculator"
      description="Calculate your Equated Monthly Installment (EMI) for home, car, or personal loans instantly. Visualize the breakdown of principal vs interest."
      slug="emi-calculator"
      howToUse={[
        "Enter your total Loan Amount.",
        "Enter the annual Interest Rate (%) offered by your bank.",
        "Set the Loan Tenure in years.",
        "View your monthly EMI, total interest payable, and the visual breakdown."
      ]}
      features={[
        "Instant, accurate EMI calculation",
        "Interactive Doughnut chart showing Principal vs Interest",
        "Total payment and interest breakdown",
        "Responsive, easy-to-use sliders"
      ]}
      faqs={[
        {
          question: "How is EMI calculated?",
          answer: "EMI is calculated using the formula: EMI = P × r × (1 + r)^n / ((1 + r)^n - 1), where P is Loan Amount, r is monthly interest rate, and n is tenure in months."
        },
        {
          question: "Why does total interest seem so high on home loans?",
          answer: "Home loans usually have very long tenures (15-30 years). Even with low interest rates, the compounding effect over such a long period results in a high total interest payout, sometimes equal to or more than the principal amount."
        }
      ]}
    >
      <div className="mx-auto max-w-5xl grid lg:grid-cols-12 gap-8">
        
        {/* Input Controls */}
        <div className="lg:col-span-6 space-y-6">
          <div className="rounded-3xl border border-border bg-surface p-6 sm:p-8 shadow-sm space-y-8">
            <h3 className="font-semibold text-foreground border-b border-border pb-2">Loan Details</h3>
            
            <div className="space-y-6">
              {/* Loan Amount */}
              <div>
                <div className="flex justify-between mb-2">
                  <label className="text-sm font-medium text-foreground">Loan Amount</label>
                  <span className="text-sm font-bold text-primary">{formatCurrency(loanAmount)}</span>
                </div>
                <input
                  type="range"
                  min="1000"
                  max="1000000"
                  step="1000"
                  value={loanAmount}
                  onChange={(e) => setLoanAmount(parseInt(e.target.value))}
                  className="w-full accent-primary"
                />
                <input
                  type="number"
                  value={loanAmount}
                  onChange={(e) => setLoanAmount(parseInt(e.target.value) || 0)}
                  className="w-full mt-2 rounded-xl border border-border bg-background px-4 py-2 font-medium focus:border-primary focus:outline-none"
                />
              </div>

              {/* Interest Rate */}
              <div>
                <div className="flex justify-between mb-2">
                  <label className="text-sm font-medium text-foreground">Interest Rate (p.a)</label>
                  <span className="text-sm font-bold text-primary">{interestRate}%</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="30"
                  step="0.1"
                  value={interestRate}
                  onChange={(e) => setInterestRate(parseFloat(e.target.value))}
                  className="w-full accent-primary"
                />
                <input
                  type="number"
                  step="0.1"
                  value={interestRate}
                  onChange={(e) => setInterestRate(parseFloat(e.target.value) || 0)}
                  className="w-full mt-2 rounded-xl border border-border bg-background px-4 py-2 font-medium focus:border-primary focus:outline-none"
                />
              </div>

              {/* Loan Tenure */}
              <div>
                <div className="flex justify-between mb-2">
                  <label className="text-sm font-medium text-foreground">Loan Tenure (Years)</label>
                  <span className="text-sm font-bold text-primary">{loanTenureYears} Yr</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="30"
                  step="1"
                  value={loanTenureYears}
                  onChange={(e) => setLoanTenureYears(parseInt(e.target.value))}
                  className="w-full accent-primary"
                />
                <div className="flex gap-2 mt-2">
                  {[5, 10, 15, 20, 30].map(yr => (
                    <button
                      key={yr}
                      onClick={() => setLoanTenureYears(yr)}
                      className={`flex-1 py-1.5 rounded-lg text-sm font-medium border ${loanTenureYears === yr ? 'bg-primary/10 border-primary/30 text-primary' : 'bg-background border-border text-muted-foreground hover:bg-muted'}`}
                    >
                      {yr}Y
                    </button>
                  ))}
                </div>
              </div>

            </div>
          </div>
        </div>

        {/* Results & Visuals */}
        <div className="lg:col-span-6 space-y-6">
          
          <div className="rounded-3xl border border-border bg-surface p-6 sm:p-8 shadow-sm flex flex-col items-center text-center">
            <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-2">Equated Monthly Installment</h3>
            <div className="text-5xl font-bold text-primary mb-8">{formatCurrency(emi)}</div>

            <div className="w-full grid grid-cols-2 gap-4 mb-8">
              <div className="bg-muted/50 p-4 rounded-2xl border border-border">
                <div className="text-xs text-muted-foreground uppercase mb-1">Total Principal</div>
                <div className="text-lg font-bold text-foreground">{formatCurrency(loanAmount)}</div>
              </div>
              <div className="bg-destructive/5 p-4 rounded-2xl border border-destructive/20">
                <div className="text-xs text-destructive uppercase mb-1">Total Interest</div>
                <div className="text-lg font-bold text-destructive">{formatCurrency(totalInterest)}</div>
              </div>
            </div>

            <div className="w-full bg-background p-4 rounded-2xl border border-border mb-8">
              <div className="text-xs text-muted-foreground uppercase mb-1">Total Payment (Principal + Interest)</div>
              <div className="text-xl font-bold text-foreground">{formatCurrency(totalPayment)}</div>
            </div>

            {/* Doughnut Chart */}
            <div className="w-48 h-48">
              <Doughnut 
                data={{
                  labels: ['Principal Amount', 'Total Interest'],
                  datasets: [{
                    data: [loanAmount, totalInterest],
                    backgroundColor: ['#4f46e5', '#ef4444'], // Primary and Destructive
                    borderWidth: 0,
                    hoverOffset: 4
                  }]
                }}
                options={{
                  cutout: '70%',
                  plugins: { 
                    legend: { display: false }, 
                    tooltip: { 
                      callbacks: {
                        label: function(context) {
                          let label = context.label || '';
                          if (label) label += ': ';
                          if (context.parsed !== null) {
                            label += new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(context.parsed);
                          }
                          return label;
                        }
                      }
                    } 
                  }
                }}
              />
            </div>
            
          </div>

        </div>

      </div>
    </ToolLayout>
  );
}
