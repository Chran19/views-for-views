"use client";

import React, { useState, useEffect } from "react";
import ToolLayout from "@/components/ToolLayout";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from "chart.js";
import { Line } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export default function CompoundInterestTool() {
  const [initialPrincipal, setInitialPrincipal] = useState(10000);
  const [monthlyContribution, setMonthlyContribution] = useState(500);
  const [interestRate, setInterestRate] = useState(8);
  const [years, setYears] = useState(10);
  const [compoundFrequency, setCompoundFrequency] = useState(12); // 12=Monthly, 1=Annually

  const [totalPrincipal, setTotalPrincipal] = useState(0);
  const [totalInterest, setTotalInterest] = useState(0);
  const [futureValue, setFutureValue] = useState(0);
  const [chartData, setChartData] = useState<any>(null);

  useEffect(() => {
    calculateCompoundInterest();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialPrincipal, monthlyContribution, interestRate, years, compoundFrequency]);

  const calculateCompoundInterest = () => {
    let p = initialPrincipal;
    const r = interestRate / 100;
    const n = compoundFrequency; // compounding times per year
    const t = years;
    const pmt = monthlyContribution;

    // We'll calculate step by step to build chart data
    const labels = [];
    const principalData = [];
    const futureValueData = [];

    let currentBalance = p;
    let currentPrincipal = p;

    // Rate per period
    // Since contribution is monthly, it's easier to simulate month by month
    const monthlyRate = r / 12;
    const months = t * 12;

    for (let month = 1; month <= months; month++) {
      // Add contribution at the end of the month
      currentPrincipal += pmt;
      
      // Calculate interest based on compounding frequency
      // If daily (365), we approximate using the effective monthly rate.
      // But for simplicity of standard compound interest with regular monthly deposits,
      // it's standard to use the monthly compounding formula if compounding is monthly.
      
      // Simplified simulation:
      // Apply interest only at compounding boundaries, but for smooth charting, we apply effectively.
      // We will use standard continuous/monthly approximation for chart smoothness.
      let effectiveInterestThisMonth = currentBalance * monthlyRate;
      
      if (compoundFrequency === 1) {
        // Annual compounding
        effectiveInterestThisMonth = 0;
        if (month % 12 === 0) {
          // calculate annual interest on balance
          // Approximation for chart
          effectiveInterestThisMonth = currentBalance * r;
        }
      } else if (compoundFrequency === 365) {
        // Daily compounding -> slightly higher effective rate
        const dailyRate = r / 365;
        effectiveInterestThisMonth = currentBalance * (Math.pow(1 + dailyRate, 30) - 1);
      }

      currentBalance += pmt + effectiveInterestThisMonth;

      // Save yearly data points
      if (month % 12 === 0) {
        const yearNum = month / 12;
        labels.push(`Year ${yearNum}`);
        principalData.push(currentPrincipal);
        futureValueData.push(currentBalance);
      }
    }

    setTotalPrincipal(currentPrincipal);
    setFutureValue(currentBalance);
    setTotalInterest(currentBalance - currentPrincipal);

    setChartData({
      labels,
      datasets: [
        {
          label: 'Total Future Value',
          data: futureValueData,
          borderColor: 'rgba(79, 70, 229, 1)',
          backgroundColor: 'rgba(79, 70, 229, 0.1)',
          fill: true,
          tension: 0.4,
        },
        {
          label: 'Total Contributions',
          data: principalData,
          borderColor: 'rgba(156, 163, 175, 1)',
          backgroundColor: 'transparent',
          borderDash: [5, 5],
          fill: false,
          tension: 0.4,
        }
      ],
    });
  };

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(val);
  };

  return (
    <ToolLayout
      title="Compound Interest Calculator"
      description="Calculate how your money grows over time with the power of compound interest. Factor in regular contributions and view a visual growth chart."
      slug="compound-interest"
      howToUse={[
        "Enter your Initial Deposit (starting balance).",
        "Add any Regular Monthly Contributions you plan to make.",
        "Set the Annual Interest Rate you expect to earn.",
        "Choose how many Years you want to let the money grow.",
        "Select the Compounding Frequency (how often interest is calculated and added to the balance)."
      ]}
      features={[
        "Supports regular monthly additions",
        "Multiple compounding frequencies (Daily, Monthly, Annually)",
        "Interactive growth chart showing principal vs. interest",
        "Instant and responsive calculations"
      ]}
      faqs={[
        {
          question: "What is compound interest?",
          answer: "Compound interest is the interest on a deposit calculated based on both the initial principal and the accumulated interest from previous periods. It makes your wealth grow exponentially over time."
        },
        {
          question: "Why does compounding frequency matter?",
          answer: "The more frequently interest is compounded (e.g., daily instead of annually), the faster your money grows, because you earn interest on your interest sooner."
        }
      ]}
    >
      <div className="mx-auto max-w-5xl grid lg:grid-cols-12 gap-8">
        
        {/* Input Controls */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-3xl border border-border bg-surface p-6 sm:p-8 shadow-sm space-y-6">
            <h3 className="font-semibold text-foreground border-b border-border pb-2">Growth Parameters</h3>
            
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Initial Deposit</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-muted-foreground font-semibold">$</div>
                <input
                  type="number"
                  min="0"
                  value={initialPrincipal}
                  onChange={(e) => setInitialPrincipal(parseFloat(e.target.value) || 0)}
                  className="w-full rounded-xl border border-border bg-background py-3 pl-8 pr-4 font-bold text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Monthly Contribution</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-muted-foreground font-semibold">$</div>
                <input
                  type="number"
                  min="0"
                  value={monthlyContribution}
                  onChange={(e) => setMonthlyContribution(parseFloat(e.target.value) || 0)}
                  className="w-full rounded-xl border border-border bg-background py-3 pl-8 pr-4 font-bold text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Annual Interest Rate (%)</label>
              <input
                type="number"
                min="0"
                step="0.1"
                value={interestRate}
                onChange={(e) => setInterestRate(parseFloat(e.target.value) || 0)}
                className="w-full rounded-xl border border-border bg-background py-3 px-4 font-bold text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>

            <div>
              <div className="flex justify-between mb-2">
                <label className="text-sm font-medium text-foreground">Years to Grow</label>
                <span className="text-sm font-bold text-primary">{years} Yr</span>
              </div>
              <input
                type="range"
                min="1"
                max="50"
                step="1"
                value={years}
                onChange={(e) => setYears(parseInt(e.target.value))}
                className="w-full accent-primary"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Compound Frequency</label>
              <select
                value={compoundFrequency}
                onChange={(e) => setCompoundFrequency(parseInt(e.target.value))}
                className="w-full rounded-xl border border-border bg-background px-4 py-3 font-medium text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              >
                <option value={1}>Annually (1/yr)</option>
                <option value={12}>Monthly (12/yr)</option>
                <option value={365}>Daily (365/yr)</option>
              </select>
            </div>

          </div>
        </div>

        {/* Results & Visuals */}
        <div className="lg:col-span-7 space-y-6 flex flex-col">
          
          {/* Top summary cards */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm text-center">
              <div className="text-sm text-muted-foreground uppercase tracking-wider mb-2 font-medium">Total Contributions</div>
              <div className="text-2xl font-bold text-foreground">{formatCurrency(totalPrincipal)}</div>
            </div>
            <div className="rounded-2xl border border-success/30 bg-success/5 p-6 shadow-sm text-center">
              <div className="text-sm text-success uppercase tracking-wider mb-2 font-medium">Interest Earned</div>
              <div className="text-2xl font-bold text-success">+{formatCurrency(totalInterest)}</div>
            </div>
          </div>

          <div className="rounded-2xl border border-primary/30 bg-primary/5 p-8 shadow-sm flex items-center justify-between">
            <div className="text-sm font-bold text-primary uppercase tracking-wider">Future Value</div>
            <div className="text-4xl font-black text-primary">{formatCurrency(futureValue)}</div>
          </div>

          {/* Line Chart */}
          <div className="flex-1 rounded-3xl border border-border bg-surface p-6 shadow-sm min-h-[300px]">
            {chartData && (
              <Line
                data={chartData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: { position: 'top' },
                    tooltip: {
                      callbacks: {
                        label: function(context) {
                          let label = context.dataset.label || '';
                          if (label) label += ': ';
                          if (context.parsed.y !== null) {
                            label += new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(context.parsed.y);
                          }
                          return label;
                        }
                      }
                    }
                  },
                  scales: {
                    y: {
                      ticks: {
                        callback: function(value) {
                          return '$' + (Number(value) >= 1000 ? (Number(value)/1000) + 'k' : value);
                        }
                      }
                    }
                  }
                }}
              />
            )}
          </div>

        </div>

      </div>
    </ToolLayout>
  );
}
