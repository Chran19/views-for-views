"use client";

import { useState, useMemo } from "react";
import ToolLayout from "@/components/ToolLayout";

export default function CompoundInterestCalculatorPage() {
  const [principalStr, setPrincipalStr] = useState("10000");
  const [monthlyContributionStr, setMonthlyContributionStr] = useState("500");
  const [rateStr, setRateStr] = useState("7");
  const [yearsStr, setYearsStr] = useState("10");
  const [frequency, setFrequency] = useState<"1" | "2" | "4" | "12" | "365">("12");

  const { futureValue, totalContributions, totalInterest, principal, yearlyData } = useMemo(() => {
    const p = parseFloat(principalStr) || 0;
    const pmt = parseFloat(monthlyContributionStr) || 0;
    const r = parseFloat(rateStr) || 0;
    const t = parseFloat(yearsStr) || 0;
    const n = parseInt(frequency, 10);

    if (r < 0 || t <= 0) {
      return { futureValue: 0, totalContributions: 0, totalInterest: 0, principal: p, yearlyData: [] };
    }

    const ratePerPeriod = r / 100 / n;
    
    // Calculate year by year for the schedule
    let currentBalance = p;
    let totalPrincipalPaid = p;
    let totalIntEarned = 0;
    const yearlySchedule = [];

    // Monthly PMT handling
    let periodsPerYear = n;
    // If they contribute monthly but compound annually
    const effectiveAnnualRate = Math.pow(1 + ratePerPeriod, n) - 1;
    const effectiveMonthlyRate = Math.pow(1 + effectiveAnnualRate, 1/12) - 1;

    for (let year = 1; year <= t; year++) {
       let startBalance = currentBalance;
       
       // Calculate this year's growth
       // For simplicity in the schedule, we'll calculate month by month if they do monthly contributions
       for (let m = 1; m <= 12; m++) {
          if (pmt > 0) {
             currentBalance += pmt;
             totalPrincipalPaid += pmt;
          }
          currentBalance = currentBalance * (1 + effectiveMonthlyRate);
       }
       
       const interestThisYear = currentBalance - startBalance - (pmt * 12);
       totalIntEarned += interestThisYear;

       yearlySchedule.push({
          year,
          contributions: totalPrincipalPaid,
          interest: totalIntEarned,
          balance: currentBalance
       });
    }

    return {
      futureValue: currentBalance,
      totalContributions: totalPrincipalPaid,
      totalInterest: totalIntEarned,
      principal: p,
      yearlyData: yearlySchedule
    };
  }, [principalStr, monthlyContributionStr, rateStr, yearsStr, frequency]);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const calculatePieRadius = (percent: number, radius: number) => {
     const circumference = 2 * Math.PI * radius;
     return `${(percent * circumference) / 100} ${circumference}`;
  };

  const initialPercent = futureValue > 0 ? (principal / futureValue) * 100 : 33.3;
  const contributionsPercent = futureValue > 0 ? ((totalContributions - principal) / futureValue) * 100 : 33.3;
  const interestPercent = futureValue > 0 ? (totalInterest / futureValue) * 100 : 33.3;

  return (
    <ToolLayout
      title="Advanced Compound Interest"
      description="Visualize the magic of compound interest. Calculate how your initial investments and monthly contributions grow exponentially over time."
      slug="compound-interest-calculator"
      howToUse={[
        "Step 1: Enter your Initial Investment.",
        "Step 2: Enter any regular Monthly Contributions you plan to make.",
        "Step 3: Provide the estimated Annual Interest Rate (e.g. 7% for S&P 500).",
        "Step 4: Use the slider to set the number of Years to grow.",
        "Step 5: View your live results, pie charts, and year-by-year growth table."
      ]}
      features={[
        "Visual Growth Chart: Beautiful SVG pie chart breaking down exactly where your wealth came from.",
        "Yearly Schedule: Detailed table showing your balance compound and explode year over year.",
        "Real-Time Analytics: Watch your future wealth change instantly as you adjust the sliders.",
        "Custom Compounding: Choose Daily, Monthly, or Annual compound frequencies.",
        "100% Client-Side Private: Your financial projections never leave your browser."
      ]}
      faqs={[
        {
          question: "What is Compound Interest?",
          answer: "Compound interest is the interest on a deposit calculated based on both the initial principal and the accumulated interest from previous periods. Basically, it's 'interest on interest', which makes your wealth grow at an accelerating rate."
        },
        {
          question: "What is a realistic interest rate?",
          answer: "Historically, the stock market (like the S&P 500) has returned an average of 7-10% annually over long periods. High-yield savings accounts currently offer around 4-5%."
        },
        {
          question: "Why do my earnings explode in later years?",
          answer: "Because you are earning interest on your previously earned interest. In year 30, you might earn more in pure interest than you contributed in the entire first 10 years combined."
        }
      ]}
    >
      <div className="flex flex-col gap-8 max-w-6xl mx-auto w-full items-start">
        
        <div className="grid lg:grid-cols-12 gap-8 w-full">
           
           {/* Left Controls */}
           <div className="lg:col-span-5 flex flex-col gap-6 bg-card p-6 sm:p-8 rounded-[40px] border border-border shadow-lg h-fit">
             <h3 className="text-xl font-black text-foreground mb-2 flex items-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-primary"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>
                Investment Strategy
             </h3>

             {/* Initial Investment */}
             <div className="flex flex-col gap-4">
                <div className="flex justify-between items-end">
                   <label className="text-sm font-bold text-foreground uppercase tracking-widest">Initial Investment</label>
                   <div className="relative w-1/2">
                     <span className="absolute left-4 top-1/2 -translate-y-1/2 font-black text-primary">$</span>
                     <input
                       type="number"
                       value={principalStr}
                       onChange={(e) => setPrincipalStr(e.target.value)}
                       className="w-full bg-input border-2 border-input-border rounded-xl py-2 pl-8 pr-4 font-mono font-bold text-foreground focus:border-primary focus:outline-none text-right"
                     />
                   </div>
                </div>
                <input 
                   type="range" min="0" max="100000" step="1000" 
                   value={principalStr} 
                   onChange={(e) => setPrincipalStr(e.target.value)}
                   className="w-full accent-primary"
                />
             </div>

             {/* Monthly Contribution */}
             <div className="flex flex-col gap-4">
                <div className="flex justify-between items-end">
                   <label className="text-sm font-bold text-foreground uppercase tracking-widest text-[#0ea5e9]">Monthly Addition</label>
                   <div className="relative w-1/2">
                     <span className="absolute left-4 top-1/2 -translate-y-1/2 font-black text-[#0ea5e9]">$</span>
                     <input
                       type="number"
                       value={monthlyContributionStr}
                       onChange={(e) => setMonthlyContributionStr(e.target.value)}
                       className="w-full bg-input border-2 border-input-border rounded-xl py-2 pl-8 pr-4 font-mono font-bold text-foreground focus:border-[#0ea5e9] focus:outline-none text-right"
                     />
                   </div>
                </div>
                <input 
                   type="range" min="0" max="5000" step="50" 
                   value={monthlyContributionStr} 
                   onChange={(e) => setMonthlyContributionStr(e.target.value)}
                   className="w-full accent-[#0ea5e9]"
                />
             </div>

             <div className="grid grid-cols-2 gap-4 border-t border-border pt-4">
                {/* Interest Rate */}
                <div className="flex flex-col gap-2">
                   <label className="text-[10px] font-bold text-success uppercase tracking-widest">Interest Rate</label>
                   <div className="relative">
                     <span className="absolute right-3 top-1/2 -translate-y-1/2 font-black text-success text-sm">%</span>
                     <input
                       type="number"
                       value={rateStr}
                       onChange={(e) => setRateStr(e.target.value)}
                       className="w-full bg-input border-2 border-input-border rounded-xl py-2 pl-3 pr-7 font-mono font-bold text-foreground focus:border-success focus:outline-none text-right text-sm"
                     />
                   </div>
                </div>

                {/* Years */}
                <div className="flex flex-col gap-2">
                   <label className="text-[10px] font-bold text-foreground uppercase tracking-widest">Years to Grow</label>
                   <input
                     type="number"
                     value={yearsStr}
                     onChange={(e) => setYearsStr(e.target.value)}
                     className="w-full bg-input border-2 border-input-border rounded-xl py-2 px-3 font-mono font-bold text-foreground focus:border-primary focus:outline-none text-right text-sm"
                   />
                </div>
             </div>
             <input 
                type="range" min="1" max="50" step="1" 
                value={yearsStr} 
                onChange={(e) => setYearsStr(e.target.value)}
                className="w-full accent-foreground mt-[-10px]"
             />

             {/* Compound Freq */}
             <div className="flex flex-col gap-2 border-t border-border pt-4 mt-2">
                <label className="text-[10px] font-bold text-foreground uppercase tracking-widest">Compounding Frequency</label>
                <select
                  value={frequency}
                  onChange={(e) => setFrequency(e.target.value as any)}
                  className="w-full rounded-xl border-2 border-input-border bg-input px-4 py-3 text-sm font-bold text-foreground focus:border-primary focus:outline-none"
                >
                  <option value="1">Annually (Once a year)</option>
                  <option value="2">Semi-Annually (Twice a year)</option>
                  <option value="4">Quarterly (4 times a year)</option>
                  <option value="12">Monthly (12 times a year)</option>
                  <option value="365">Daily (365 times a year)</option>
                </select>
             </div>

           </div>

           {/* Right Results */}
           <div className="lg:col-span-7 flex flex-col gap-6">
              
              <div className="bg-primary/10 border-2 border-primary/20 p-8 rounded-[40px] flex flex-col items-center justify-center text-center shadow-lg relative overflow-hidden h-64">
                 <div className="absolute -top-10 -right-10 opacity-10 pointer-events-none">
                    <svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>
                 </div>
                 <span className="text-xs font-black uppercase tracking-widest text-primary mb-2 z-10">Total Future Value</span>
                 <span className="text-5xl sm:text-7xl font-black text-primary z-10">{formatCurrency(futureValue)}</span>
              </div>

              <div className="grid sm:grid-cols-2 gap-6">
                 
                 {/* Visual Pie Chart */}
                 <div className="bg-card border border-border p-6 rounded-3xl shadow-sm flex flex-col items-center justify-center">
                    <div className="relative w-40 h-40 transform -rotate-90 mb-4">
                       {/* Initial Circle */}
                       <svg width="100%" height="100%" viewBox="0 0 100 100" className="absolute top-0 left-0">
                          <circle cx="50" cy="50" r="40" fill="transparent" stroke="currentColor" strokeWidth="20" className="text-primary" />
                       </svg>
                       {/* Contributions Circle */}
                       <svg width="100%" height="100%" viewBox="0 0 100 100" className="absolute top-0 left-0">
                          <circle 
                             cx="50" cy="50" r="40" 
                             fill="transparent" 
                             stroke="currentColor" 
                             strokeWidth="20" 
                             strokeDasharray={calculatePieRadius(contributionsPercent + interestPercent, 40)}
                             className="text-[#0ea5e9] transition-all duration-500 ease-out" 
                          />
                       </svg>
                       {/* Interest Circle */}
                       <svg width="100%" height="100%" viewBox="0 0 100 100" className="absolute top-0 left-0">
                          <circle 
                             cx="50" cy="50" r="40" 
                             fill="transparent" 
                             stroke="currentColor" 
                             strokeWidth="20" 
                             strokeDasharray={calculatePieRadius(interestPercent, 40)}
                             className="text-success transition-all duration-500 ease-out" 
                          />
                       </svg>
                    </div>
                    <div className="flex gap-2 w-full text-center mt-2">
                       <div className="flex-1 flex flex-col items-center">
                          <div className="w-2 h-2 rounded-full bg-primary mb-1"></div>
                          <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">Initial</span>
                          <span className="text-xs font-bold">{initialPercent.toFixed(1)}%</span>
                       </div>
                       <div className="flex-1 flex flex-col items-center">
                          <div className="w-2 h-2 rounded-full bg-[#0ea5e9] mb-1"></div>
                          <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">Added</span>
                          <span className="text-xs font-bold">{contributionsPercent.toFixed(1)}%</span>
                       </div>
                       <div className="flex-1 flex flex-col items-center">
                          <div className="w-2 h-2 rounded-full bg-success mb-1"></div>
                          <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">Interest</span>
                          <span className="text-xs font-bold">{interestPercent.toFixed(1)}%</span>
                       </div>
                    </div>
                 </div>

                 <div className="flex flex-col gap-4 justify-center">
                    <div className="bg-card border border-border p-5 rounded-3xl shadow-sm flex flex-col justify-center">
                       <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1">Total Principal Invested</span>
                       <span className="text-2xl font-black text-foreground">{formatCurrency(totalContributions)}</span>
                    </div>
                    <div className="bg-success/10 border border-success/20 p-5 rounded-3xl shadow-sm flex flex-col justify-center">
                       <span className="text-[10px] font-black uppercase tracking-widest text-success mb-1">Total Interest Earned</span>
                       <span className="text-2xl font-black text-success">{formatCurrency(totalInterest)}</span>
                    </div>
                 </div>

              </div>

           </div>
        </div>

        {/* Yearly Schedule */}
        {yearlyData.length > 0 && (
           <div className="w-full flex flex-col gap-4 mt-8 animate-in slide-in-from-bottom-4 duration-500">
              <h3 className="text-2xl font-black text-foreground flex items-center gap-2">
                 <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-success"><path d="M2 20h.01"/><path d="M7 20v-4"/><path d="M12 20v-8"/><path d="M17 20V8"/><path d="M22 4v16"/></svg>
                 Yearly Growth Schedule
              </h3>
              <div className="bg-card border border-border rounded-3xl overflow-hidden shadow-sm h-[400px] flex flex-col">
                 <div className="overflow-auto flex-1">
                    <table className="w-full text-sm text-right relative">
                       <thead className="bg-surface sticky top-0 z-10 shadow-sm border-b border-border text-muted-foreground uppercase text-[10px] font-black tracking-widest">
                          <tr>
                             <th className="px-6 py-4 text-center">Year</th>
                             <th className="px-6 py-4">Total Invested</th>
                             <th className="px-6 py-4 text-success">Interest Earned</th>
                             <th className="px-6 py-4 text-primary">Year-End Balance</th>
                          </tr>
                       </thead>
                       <tbody className="divide-y divide-border bg-input">
                          {yearlyData.map((row) => (
                             <tr key={row.year} className="hover:bg-surface transition-colors">
                                <td className="px-6 py-3 font-mono font-bold text-foreground text-center border-r border-border">
                                   {row.year}
                                </td>
                                <td className="px-6 py-3 font-mono font-bold text-muted-foreground">
                                   {formatCurrency(row.contributions)}
                                </td>
                                <td className="px-6 py-3 font-mono font-bold text-success">
                                   {formatCurrency(row.interest)}
                                </td>
                                <td className="px-6 py-3 font-mono font-black text-primary border-l border-border bg-surface/30">
                                   {formatCurrency(row.balance)}
                                </td>
                             </tr>
                          ))}
                       </tbody>
                    </table>
                 </div>
                 <div className="bg-surface px-6 py-4 border-t border-border flex justify-between items-center text-xs font-bold text-muted-foreground uppercase tracking-widest">
                    <span>Showing {yearlyData.length} Years</span>
                    <span>Scroll to view more</span>
                 </div>
              </div>
           </div>
        )}

      </div>
    </ToolLayout>
  );
}
