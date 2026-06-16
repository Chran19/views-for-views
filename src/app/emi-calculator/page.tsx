"use client";

import { useState, useMemo } from "react";
import ToolLayout from "@/components/ToolLayout";

export default function EMICalculatorPage() {
  const [principalStr, setPrincipalStr] = useState("100000");
  const [rateStr, setRateStr] = useState("6.5");
  const [tenureStr, setTenureStr] = useState("5");
  const [tenureType, setTenureType] = useState<"years" | "months">("years");

  const { emi, totalInterest, totalPayment, schedule, principal } = useMemo(() => {
    const p = parseFloat(principalStr);
    const r = parseFloat(rateStr);
    const t = parseFloat(tenureStr);

    if (isNaN(p) || isNaN(r) || isNaN(t) || p <= 0 || r <= 0 || t <= 0) {
      return { emi: 0, totalInterest: 0, totalPayment: 0, schedule: [], principal: 0 };
    }

    const months = tenureType === "years" ? t * 12 : t;
    const monthlyRate = r / 12 / 100;
    
    const emiCalc = (p * monthlyRate * Math.pow(1 + monthlyRate, months)) / (Math.pow(1 + monthlyRate, months) - 1);
    const totalPay = emiCalc * months;
    const totalInt = totalPay - p;

    // Generate Amortization Schedule
    const sched = [];
    let balance = p;
    for (let i = 1; i <= months; i++) {
       const interestForMonth = balance * monthlyRate;
       let principalForMonth = emiCalc - interestForMonth;
       
       if (balance < principalForMonth) {
          principalForMonth = balance;
       }
       
       balance -= principalForMonth;
       
       sched.push({
          month: i,
          principalPaid: principalForMonth,
          interestPaid: interestForMonth,
          balance: Math.max(0, balance)
       });
    }

    return {
      emi: emiCalc,
      totalInterest: totalInt,
      totalPayment: totalPay,
      schedule: sched,
      principal: p
    };
  }, [principalStr, rateStr, tenureStr, tenureType]);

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
     const strokeDasharray = `${(percent * circumference) / 100} ${circumference}`;
     return strokeDasharray;
  };

  const principalPercent = totalPayment > 0 ? (principal / totalPayment) * 100 : 50;
  const interestPercent = totalPayment > 0 ? (totalInterest / totalPayment) * 100 : 50;

  return (
    <ToolLayout
      title="Advanced EMI Calculator"
      description="Calculate your Equated Monthly Installment (EMI) for home, car, or personal loans. Features an interactive amortization schedule and visual pie charts."
      slug="emi-calculator"
      howToUse={[
        "Step 1: Use the sliders or text boxes to enter your Total Loan Amount (Principal).",
        "Step 2: Enter the Annual Interest Rate (%) provided by your bank.",
        "Step 3: Enter the Loan Tenure (duration) in either years or months.",
        "Step 4: The calculator automatically updates your Monthly EMI in real-time.",
        "Step 5: Scroll down to view the visual pie chart breakdown and the full month-by-month Amortization Schedule."
      ]}
      features={[
        "Real-Time Calculation: Automatically updates as you drag sliders or type.",
        "Visual Pie Chart: Beautiful SVG breakdown of your Principal vs Total Interest payable.",
        "Amortization Schedule: Complete month-by-month table showing how much of your payment goes to interest vs principal.",
        "Granular Controls: Toggle loan duration between Years or Months seamlessly.",
        "100% Client-Side Private: Your financial data is never transmitted to any server."
      ]}
      faqs={[
        {
          question: "What is an EMI?",
          answer: "EMI stands for Equated Monthly Installment. It is the fixed amount you pay to a lender every month until the loan is fully paid off. It consists of a portion of the principal amount and the interest."
        },
        {
          question: "How is EMI calculated?",
          answer: "The mathematical formula for EMI is: [P x R x (1+R)^N]/[(1+R)^N-1], where P is Principal amount, R is monthly interest rate, and N is the number of monthly installments."
        },
        {
          question: "Why does most of my EMI go to interest early on?",
          answer: "This is called Amortization. In the early years of a loan, your outstanding principal balance is highest, so the interest calculated on it is also highest. As you pay off the principal over time, the interest portion shrinks and the principal portion of your EMI grows."
        }
      ]}
    >
      <div className="flex flex-col gap-8 max-w-6xl mx-auto w-full items-start">
        
        <div className="grid lg:grid-cols-12 gap-8 w-full">
           
           {/* Left Controls */}
           <div className="lg:col-span-5 flex flex-col gap-6 bg-card p-6 sm:p-8 rounded-3xl border border-border shadow-lg h-fit">
             <h3 className="text-xl font-black text-foreground mb-2 flex items-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-primary"><rect width="16" height="20" x="4" y="2" rx="2" ry="2"/><line x1="8" x2="16" y1="6" y2="6"/><line x1="16" x2="16.01" y1="10" y2="10"/><line x1="12" x2="12.01" y1="10" y2="10"/><line x1="8" x2="8.01" y1="10" y2="10"/><line x1="16" x2="16.01" y1="14" y2="14"/><line x1="12" x2="12.01" y1="14" y2="14"/><line x1="8" x2="8.01" y1="14" y2="14"/><line x1="16" x2="16.01" y1="18" y2="18"/><line x1="12" x2="12.01" y1="18" y2="18"/><line x1="8" x2="8.01" y1="18" y2="18"/></svg>
                Loan Details
             </h3>

             {/* Principal */}
             <div className="flex flex-col gap-4">
                <div className="flex justify-between items-end">
                   <label className="text-sm font-bold text-foreground uppercase tracking-widest">Loan Amount</label>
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
                   type="range" min="1000" max="1000000" step="1000" 
                   value={principalStr} 
                   onChange={(e) => setPrincipalStr(e.target.value)}
                   className="w-full accent-primary"
                />
             </div>

             {/* Interest Rate */}
             <div className="flex flex-col gap-4">
                <div className="flex justify-between items-end">
                   <label className="text-sm font-bold text-foreground uppercase tracking-widest">Interest Rate</label>
                   <div className="relative w-1/3">
                     <span className="absolute right-4 top-1/2 -translate-y-1/2 font-black text-danger">%</span>
                     <input
                       type="number"
                       value={rateStr}
                       onChange={(e) => setRateStr(e.target.value)}
                       className="w-full bg-input border-2 border-input-border rounded-xl py-2 pl-4 pr-8 font-mono font-bold text-foreground focus:border-danger focus:outline-none text-right"
                     />
                   </div>
                </div>
                <input 
                   type="range" min="0.1" max="30" step="0.1" 
                   value={rateStr} 
                   onChange={(e) => setRateStr(e.target.value)}
                   className="w-full accent-danger"
                />
             </div>

             {/* Tenure */}
             <div className="flex flex-col gap-4">
                <div className="flex justify-between items-end">
                   <label className="text-sm font-bold text-foreground uppercase tracking-widest">Loan Tenure</label>
                   <div className="flex gap-2 w-1/2">
                     <input
                       type="number"
                       value={tenureStr}
                       onChange={(e) => setTenureStr(e.target.value)}
                       className="w-1/2 bg-input border-2 border-input-border rounded-xl px-4 py-2 font-mono font-bold text-foreground focus:border-success focus:outline-none text-center"
                     />
                     <select
                       value={tenureType}
                       onChange={(e) => setTenureType(e.target.value as "years" | "months")}
                       className="w-1/2 bg-input border-2 border-input-border rounded-xl px-2 py-2 font-bold text-xs text-foreground focus:border-success focus:outline-none"
                     >
                       <option value="years">Years</option>
                       <option value="months">Months</option>
                     </select>
                   </div>
                </div>
                <input 
                   type="range" min="1" max={tenureType === 'years' ? 30 : 360} step="1" 
                   value={tenureStr} 
                   onChange={(e) => setTenureStr(e.target.value)}
                   className="w-full accent-success"
                />
             </div>
           </div>

           {/* Right Results */}
           <div className="lg:col-span-7 flex flex-col gap-6">
              
              <div className="bg-primary/10 border-2 border-primary/20 p-8 rounded-3xl flex flex-col items-center justify-center text-center shadow-lg relative overflow-hidden">
                 <div className="absolute -top-10 -right-10 opacity-10 pointer-events-none">
                    <svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary"><circle cx="12" cy="12" r="10"/><path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"/><path d="M12 18V6"/></svg>
                 </div>
                 <span className="text-xs font-black uppercase tracking-widest text-primary mb-2 z-10">Monthly EMI Payment</span>
                 <span className="text-5xl sm:text-7xl font-black text-primary z-10">{formatCurrency(emi)}</span>
              </div>

              <div className="grid sm:grid-cols-2 gap-6">
                 
                 {/* Visual Pie Chart */}
                 <div className="bg-card border border-border p-6 rounded-3xl shadow-sm flex flex-col items-center justify-center">
                    <div className="relative w-40 h-40 transform -rotate-90 mb-4">
                       {/* Principal Circle */}
                       <svg width="100%" height="100%" viewBox="0 0 100 100" className="absolute top-0 left-0">
                          <circle cx="50" cy="50" r="40" fill="transparent" stroke="currentColor" strokeWidth="20" className="text-primary" />
                       </svg>
                       {/* Interest Circle */}
                       <svg width="100%" height="100%" viewBox="0 0 100 100" className="absolute top-0 left-0">
                          <circle 
                             cx="50" cy="50" r="40" 
                             fill="transparent" 
                             stroke="currentColor" 
                             strokeWidth="20" 
                             strokeDasharray={calculatePieRadius(interestPercent, 40)}
                             className="text-danger transition-all duration-500 ease-out" 
                          />
                       </svg>
                    </div>
                    <div className="flex gap-4 w-full text-center">
                       <div className="flex-1 flex flex-col">
                          <div className="w-3 h-3 rounded-full bg-primary mx-auto mb-1"></div>
                          <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Principal</span>
                          <span className="text-sm font-bold">{principalPercent.toFixed(1)}%</span>
                       </div>
                       <div className="flex-1 flex flex-col">
                          <div className="w-3 h-3 rounded-full bg-danger mx-auto mb-1"></div>
                          <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Interest</span>
                          <span className="text-sm font-bold">{interestPercent.toFixed(1)}%</span>
                       </div>
                    </div>
                 </div>

                 <div className="flex flex-col gap-6">
                    <div className="bg-card border border-border p-6 rounded-3xl shadow-sm flex flex-col justify-center h-full">
                       <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1">Total Principal</span>
                       <span className="text-2xl font-black text-foreground mb-4">{formatCurrency(principal)}</span>
                       
                       <span className="text-[10px] font-black uppercase tracking-widest text-danger mb-1">Total Interest</span>
                       <span className="text-2xl font-black text-danger mb-4">{formatCurrency(totalInterest)}</span>

                       <div className="w-full h-[1px] bg-border mb-4"></div>

                       <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1">Total Amount Payable</span>
                       <span className="text-2xl font-black text-foreground">{formatCurrency(totalPayment)}</span>
                    </div>
                 </div>

              </div>

           </div>
        </div>

        {/* Amortization Schedule */}
        {schedule.length > 0 && (
           <div className="w-full flex flex-col gap-4 mt-8 animate-in slide-in-from-bottom-4 duration-500">
              <h3 className="text-2xl font-black text-foreground flex items-center gap-2">
                 <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-primary"><path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/></svg>
                 Amortization Schedule
              </h3>
              <div className="bg-card border border-border rounded-3xl overflow-hidden shadow-sm h-[500px] flex flex-col">
                 <div className="overflow-auto flex-1">
                    <table className="w-full text-sm text-right relative">
                       <thead className="bg-surface sticky top-0 z-10 shadow-sm border-b border-border text-muted-foreground uppercase text-[10px] font-black tracking-widest">
                          <tr>
                             <th className="px-6 py-4 text-center">Month</th>
                             <th className="px-6 py-4 text-primary">EMI</th>
                             <th className="px-6 py-4">Principal Paid</th>
                             <th className="px-6 py-4 text-danger">Interest Paid</th>
                             <th className="px-6 py-4">Balance Remaining</th>
                          </tr>
                       </thead>
                       <tbody className="divide-y divide-border bg-input">
                          {schedule.map((row) => (
                             <tr key={row.month} className="hover:bg-surface transition-colors">
                                <td className="px-6 py-3 font-mono font-bold text-foreground text-center border-r border-border">
                                   {row.month}
                                </td>
                                <td className="px-6 py-3 font-mono font-bold text-primary">
                                   {formatCurrency(emi)}
                                </td>
                                <td className="px-6 py-3 font-mono font-bold text-muted-foreground">
                                   {formatCurrency(row.principalPaid)}
                                </td>
                                <td className="px-6 py-3 font-mono font-bold text-danger">
                                   {formatCurrency(row.interestPaid)}
                                </td>
                                <td className="px-6 py-3 font-mono font-black text-foreground border-l border-border bg-surface/30">
                                   {formatCurrency(row.balance)}
                                </td>
                             </tr>
                          ))}
                       </tbody>
                    </table>
                 </div>
                 <div className="bg-surface px-6 py-4 border-t border-border flex justify-between items-center text-xs font-bold text-muted-foreground uppercase tracking-widest">
                    <span>Showing {schedule.length} Months</span>
                    <span>Scroll to view more</span>
                 </div>
              </div>
           </div>
        )}

      </div>
    </ToolLayout>
  );
}
