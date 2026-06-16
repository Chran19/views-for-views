"use client";

import { useState, useMemo } from "react";
import ToolLayout from "@/components/ToolLayout";

export default function LoanCalculatorPage() {
  const [priceStr, setPriceStr] = useState("25000");
  const [downPaymentStr, setDownPaymentStr] = useState("5000");
  const [taxStr, setTaxStr] = useState("7");
  const [rateStr, setRateStr] = useState("5.5");
  const [termStr, setTermStr] = useState("60");
  const [extraPayStr, setExtraPayStr] = useState("0");

  const {
    monthlyPayment,
    principal,
    totalInterest,
    totalPaid,
    newMonthlyPayment,
    newTotalInterest,
    monthsSaved,
    interestSaved,
    payoffMonths
  } = useMemo(() => {
    const p = parseFloat(priceStr) || 0;
    const dp = parseFloat(downPaymentStr) || 0;
    const tax = parseFloat(taxStr) || 0;
    const r = parseFloat(rateStr) || 0;
    const tMonths = parseFloat(termStr) || 0;
    const extra = parseFloat(extraPayStr) || 0;

    if (p <= 0 || r <= 0 || tMonths <= 0) {
      return {
        monthlyPayment: 0, principal: 0, totalInterest: 0, totalPaid: 0,
        newMonthlyPayment: 0, newTotalInterest: 0, monthsSaved: 0, interestSaved: 0, payoffMonths: 0
      };
    }

    const taxAmount = p * (tax / 100);
    const principalAmount = Math.max(0, p + taxAmount - dp);
    const monthlyRate = r / 12 / 100;

    // Standard Calc
    let standardMonthly = 0;
    let standardInterest = 0;
    if (principalAmount > 0) {
      standardMonthly = (principalAmount * monthlyRate * Math.pow(1 + monthlyRate, tMonths)) / (Math.pow(1 + monthlyRate, tMonths) - 1);
      standardInterest = (standardMonthly * tMonths) - principalAmount;
    }

    // Extra Payment Calc
    let currentBalance = principalAmount;
    let actualMonths = 0;
    let actualInterest = 0;
    const actualMonthlyPayment = standardMonthly + extra;

    if (principalAmount > 0) {
       // Prevent infinite loops if payment is too small
       if (actualMonthlyPayment <= currentBalance * monthlyRate) {
          actualMonths = tMonths;
          actualInterest = standardInterest;
       } else {
          while (currentBalance > 0 && actualMonths < 1200) { // Max 100 years guard
             actualMonths++;
             const interestForMonth = currentBalance * monthlyRate;
             actualInterest += interestForMonth;
             
             let principalForMonth = actualMonthlyPayment - interestForMonth;
             if (currentBalance < principalForMonth) {
                principalForMonth = currentBalance;
             }
             currentBalance -= principalForMonth;
          }
       }
    }

    return {
      monthlyPayment: standardMonthly,
      principal: principalAmount,
      totalInterest: standardInterest,
      totalPaid: (standardMonthly * tMonths),
      newMonthlyPayment: actualMonthlyPayment,
      newTotalInterest: actualInterest,
      monthsSaved: Math.max(0, tMonths - actualMonths),
      interestSaved: Math.max(0, standardInterest - actualInterest),
      payoffMonths: actualMonths
    };

  }, [priceStr, downPaymentStr, taxStr, rateStr, termStr, extraPayStr]);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  return (
    <ToolLayout
      title="Advanced Loan Calculator"
      description="Calculate Auto or Personal loan payments. See exactly how much money and time you can save by adding extra monthly payments."
      slug="loan-calculator"
      howToUse={[
        "Step 1: Enter the Purchase Price of the car or total loan amount.",
        "Step 2: Enter your Down Payment and local Sales Tax.",
        "Step 3: Provide the Interest Rate and Loan Term (in months).",
        "Step 4: Use the 'Extra Monthly Payment' slider to see how much interest and time you can save.",
        "Step 5: View your live results instantly."
      ]}
      features={[
        "Extra Payment Analyzer: Instantly see how paying an extra $50/mo slashes your interest.",
        "Tax & Down Payment Support: Automatically calculates the true principal you need to finance.",
        "Live Interactive Sliders: Watch your savings grow in real-time as you drag the slider.",
        "Auto & Personal Loans: Works perfectly for both secured and unsecured loans.",
        "100% Client-Side Private: Your financial data is securely processed in your browser."
      ]}
      faqs={[
        {
          question: "How does paying extra save me money?",
          answer: "Any extra amount you pay on top of your required minimum payment goes 100% toward your Principal balance. Because your balance drops faster, the bank has less money to charge interest on in the following months."
        },
        {
          question: "Is tax calculated before or after down payment?",
          answer: "Usually, sales tax is calculated on the total purchase price of the vehicle, and then your down payment is subtracted from that total. This calculator uses that standard formula."
        },
        {
          question: "Can I use this for a mortgage?",
          answer: "While the core math is the same, mortgages usually require calculating Property Taxes, Home Insurance, and PMI. We recommend using a dedicated Mortgage Calculator for homes."
        }
      ]}
    >
      <div className="flex flex-col gap-8 max-w-6xl mx-auto w-full items-start">
        
        <div className="grid lg:grid-cols-12 gap-8 w-full">
           
           {/* Left Controls */}
           <div className="lg:col-span-5 flex flex-col gap-6 bg-card p-6 sm:p-8 rounded-[40px] border border-border shadow-lg h-fit">
             <h3 className="text-xl font-black text-foreground mb-2 flex items-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-primary"><rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/></svg>
                Loan Terms
             </h3>

             {/* Purchase Price */}
             <div className="flex flex-col gap-4">
                <div className="flex justify-between items-end">
                   <label className="text-sm font-bold text-foreground uppercase tracking-widest">Purchase Price</label>
                   <div className="relative w-1/2">
                     <span className="absolute left-4 top-1/2 -translate-y-1/2 font-black text-primary">$</span>
                     <input
                       type="number"
                       value={priceStr}
                       onChange={(e) => setPriceStr(e.target.value)}
                       className="w-full bg-input border-2 border-input-border rounded-xl py-2 pl-8 pr-4 font-mono font-bold text-foreground focus:border-primary focus:outline-none text-right"
                     />
                   </div>
                </div>
                <input 
                   type="range" min="1000" max="150000" step="500" 
                   value={priceStr} 
                   onChange={(e) => setPriceStr(e.target.value)}
                   className="w-full accent-primary"
                />
             </div>

             <div className="grid grid-cols-2 gap-4">
                {/* Down Payment */}
                <div className="flex flex-col gap-2">
                   <label className="text-[10px] font-bold text-success uppercase tracking-widest">Down Payment</label>
                   <div className="relative">
                     <span className="absolute left-3 top-1/2 -translate-y-1/2 font-black text-success text-sm">$</span>
                     <input
                       type="number"
                       value={downPaymentStr}
                       onChange={(e) => setDownPaymentStr(e.target.value)}
                       className="w-full bg-input border-2 border-input-border rounded-xl py-2 pl-7 pr-3 font-mono font-bold text-foreground focus:border-success focus:outline-none text-right text-sm"
                     />
                   </div>
                </div>

                {/* Sales Tax */}
                <div className="flex flex-col gap-2">
                   <label className="text-[10px] font-bold text-danger uppercase tracking-widest">Sales Tax</label>
                   <div className="relative">
                     <span className="absolute right-3 top-1/2 -translate-y-1/2 font-black text-danger text-sm">%</span>
                     <input
                       type="number"
                       value={taxStr}
                       onChange={(e) => setTaxStr(e.target.value)}
                       className="w-full bg-input border-2 border-input-border rounded-xl py-2 pl-3 pr-7 font-mono font-bold text-foreground focus:border-danger focus:outline-none text-right text-sm"
                     />
                   </div>
                </div>
             </div>

             {/* Interest & Term */}
             <div className="grid grid-cols-2 gap-4 border-t border-border pt-4">
                <div className="flex flex-col gap-2">
                   <label className="text-[10px] font-bold text-foreground uppercase tracking-widest">Interest Rate</label>
                   <div className="relative">
                     <span className="absolute right-3 top-1/2 -translate-y-1/2 font-black text-muted-foreground text-sm">%</span>
                     <input
                       type="number"
                       value={rateStr}
                       onChange={(e) => setRateStr(e.target.value)}
                       className="w-full bg-input border-2 border-input-border rounded-xl py-2 pl-3 pr-7 font-mono font-bold text-foreground focus:border-primary focus:outline-none text-right text-sm"
                     />
                   </div>
                </div>

                <div className="flex flex-col gap-2">
                   <label className="text-[10px] font-bold text-foreground uppercase tracking-widest">Term (Months)</label>
                   <input
                     type="number"
                     value={termStr}
                     onChange={(e) => setTermStr(e.target.value)}
                     className="w-full bg-input border-2 border-input-border rounded-xl py-2 px-3 font-mono font-bold text-foreground focus:border-primary focus:outline-none text-right text-sm"
                   />
                </div>
             </div>

             {/* Extra Payment Analyzer */}
             <div className="flex flex-col gap-4 border-t border-border pt-4 mt-2">
                <div className="flex justify-between items-end">
                   <div className="flex flex-col">
                      <label className="text-sm font-bold text-foreground uppercase tracking-widest text-[#a855f7]">Extra Payment</label>
                      <span className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold">Add to monthly EMI</span>
                   </div>
                   <div className="relative w-2/5">
                     <span className="absolute left-3 top-1/2 -translate-y-1/2 font-black text-[#a855f7]">$</span>
                     <input
                       type="number"
                       value={extraPayStr}
                       onChange={(e) => setExtraPayStr(e.target.value)}
                       className="w-full bg-input border-2 border-input-border rounded-xl py-2 pl-7 pr-3 font-mono font-bold text-foreground focus:border-[#a855f7] focus:outline-none text-right"
                     />
                   </div>
                </div>
                <input 
                   type="range" min="0" max="1000" step="10" 
                   value={extraPayStr} 
                   onChange={(e) => setExtraPayStr(e.target.value)}
                   className="w-full accent-[#a855f7]"
                />
             </div>

           </div>

           {/* Right Results */}
           <div className="lg:col-span-7 flex flex-col gap-6">
              
              <div className="bg-primary/10 border-2 border-primary/20 p-8 rounded-[40px] flex flex-col items-center justify-center text-center shadow-lg relative overflow-hidden h-64">
                 <div className="absolute -top-10 -right-10 opacity-10 pointer-events-none">
                    <svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary"><rect width="16" height="20" x="4" y="2" rx="2" ry="2"/><line x1="8" x2="16" y1="6" y2="6"/><line x1="16" x2="16.01" y1="10" y2="10"/><line x1="12" x2="12.01" y1="10" y2="10"/><line x1="8" x2="8.01" y1="10" y2="10"/><line x1="16" x2="16.01" y1="14" y2="14"/><line x1="12" x2="12.01" y1="14" y2="14"/><line x1="8" x2="8.01" y1="14" y2="14"/><line x1="16" x2="16.01" y1="18" y2="18"/><line x1="12" x2="12.01" y1="18" y2="18"/><line x1="8" x2="8.01" y1="18" y2="18"/></svg>
                 </div>
                 <span className="text-xs font-black uppercase tracking-widest text-primary mb-2 z-10">Monthly Payment</span>
                 <span className="text-6xl sm:text-8xl font-black text-primary z-10">{formatCurrency(newMonthlyPayment)}</span>
                 {parseFloat(extraPayStr) > 0 && (
                    <span className="text-sm font-bold text-muted-foreground mt-2 z-10">Includes {formatCurrency(parseFloat(extraPayStr))} extra</span>
                 )}
              </div>

              {parseFloat(extraPayStr) > 0 ? (
                 <div className="grid sm:grid-cols-2 gap-6 animate-in zoom-in-95 duration-300">
                    <div className="bg-success/10 border-2 border-success/20 p-6 rounded-3xl shadow-sm flex flex-col justify-center relative overflow-hidden">
                       <span className="text-[10px] font-black uppercase tracking-widest text-success mb-1">Interest Saved</span>
                       <span className="text-4xl font-black text-success mb-2">{formatCurrency(interestSaved)}</span>
                       <span className="text-[10px] font-bold text-success uppercase tracking-widest">Kept in your pocket</span>
                    </div>
                    <div className="bg-[#a855f7]/10 border-2 border-[#a855f7]/20 p-6 rounded-3xl shadow-sm flex flex-col justify-center relative overflow-hidden">
                       <span className="text-[10px] font-black uppercase tracking-widest text-[#a855f7] mb-1">Time Saved</span>
                       <span className="text-4xl font-black text-[#a855f7] mb-2">{monthsSaved} Months</span>
                       <span className="text-[10px] font-bold text-[#a855f7] uppercase tracking-widest">Paid off {(monthsSaved/12).toFixed(1)} years early!</span>
                    </div>
                 </div>
              ) : (
                 <div className="grid sm:grid-cols-2 gap-6">
                    <div className="bg-card border border-border px-6 py-8 rounded-3xl shadow-sm flex flex-col items-center justify-center text-center">
                       <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1">Total Financed (Principal)</span>
                       <span className="text-3xl font-black text-foreground">{formatCurrency(principal)}</span>
                    </div>
                    <div className="bg-card border border-border px-6 py-8 rounded-3xl shadow-sm flex flex-col items-center justify-center text-center">
                       <span className="text-[10px] font-black uppercase tracking-widest text-danger mb-1">Total Interest Paid</span>
                       <span className="text-3xl font-black text-danger">{formatCurrency(totalInterest)}</span>
                    </div>
                 </div>
              )}

              <div className="w-full bg-surface border border-border rounded-2xl p-4 flex justify-between items-center text-xs font-bold uppercase tracking-widest">
                 <span className="text-muted-foreground">Total Out-Of-Pocket:</span>
                 <span className="text-foreground text-sm font-black">{formatCurrency(totalPaid)}</span>
              </div>

           </div>
        </div>

      </div>
    </ToolLayout>
  );
}
