"use client";

import { useState } from "react";
import ToolLayout from "@/components/ToolLayout";

export default function EMICalculatorPage() {
  const [principal, setPrincipal] = useState("");
  const [rate, setRate] = useState("");
  const [tenure, setTenure] = useState("");
  const [tenureType, setTenureType] = useState<"years" | "months">("years");
  
  const [result, setResult] = useState<{
    emi: number;
    totalInterest: number;
    totalPayment: number;
  } | null>(null);

  const calculate = () => {
    const p = parseFloat(principal);
    const r = parseFloat(rate);
    const t = parseFloat(tenure);

    if (isNaN(p) || isNaN(r) || isNaN(t) || p <= 0 || r <= 0 || t <= 0) {
      return;
    }

    const months = tenureType === "years" ? t * 12 : t;
    const monthlyRate = r / 12 / 100;
    
    const emi = (p * monthlyRate * Math.pow(1 + monthlyRate, months)) / (Math.pow(1 + monthlyRate, months) - 1);
    const totalPayment = emi * months;
    const totalInterest = totalPayment - p;

    setResult({
      emi,
      totalInterest,
      totalPayment,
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
      title="EMI Calculator"
      description="Calculate your Equated Monthly Installment (EMI) for home, car, or personal loans instantly."
      slug="emi-calculator"
      howToUse={[
        "Enter the principal loan amount you wish to borrow.",
        "Enter the annual interest rate (%).",
        "Enter the loan tenure (duration) and select whether it is in years or months.",
        "Click the 'Calculate' button to see your monthly EMI, total interest, and total amount payable.",
      ]}
      features={[
        "Instantly calculate Equated Monthly Installment (EMI)",
        "View total interest payable over the loan tenure",
        "View total amount payable (Principal + Interest)",
        "Supports loan tenure in both years and months",
        "Works offline and is 100% free to use",
      ]}
      faqs={[
        {
          question: "What is an EMI?",
          answer: "EMI stands for Equated Monthly Installment. It is the fixed amount you pay to a lender every month until the loan is fully paid off. It consists of a portion of the principal amount and the interest.",
        },
        {
          question: "How is EMI calculated?",
          answer: "The mathematical formula for EMI is: [P x R x (1+R)^N]/[(1+R)^N-1], where P is Principal amount, R is monthly interest rate, and N is the number of monthly installments.",
        },
        {
          question: "Does the EMI change during the loan tenure?",
          answer: "For a fixed-rate loan, the EMI remains the same throughout the tenure. For a floating-rate loan, the EMI may change if the lender changes the interest rate.",
        }
      ]}
    >
      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="principal" className="mb-1 block text-sm font-medium text-muted-foreground">
            Loan Amount (Principal)
          </label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-muted-foreground">$</span>
            <input
              id="principal"
              type="number"
              value={principal}
              onChange={(e) => setPrincipal(e.target.value)}
              placeholder="e.g., 50000"
              className="w-full rounded-xl border border-input-border bg-input py-3 pl-8 pr-4 text-lg text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label htmlFor="rate" className="mb-1 block text-sm font-medium text-muted-foreground">
            Annual Interest Rate (%)
          </label>
          <input
            id="rate"
            type="number"
            value={rate}
            onChange={(e) => setRate(e.target.value)}
            placeholder="e.g., 7.5"
            className="w-full rounded-xl border border-input-border bg-input px-4 py-3 text-lg text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="tenure" className="mb-1 block text-sm font-medium text-muted-foreground">
            Loan Tenure
          </label>
          <div className="flex gap-2">
            <input
              id="tenure"
              type="number"
              value={tenure}
              onChange={(e) => setTenure(e.target.value)}
              placeholder="e.g., 5"
              className="w-full rounded-xl border border-input-border bg-input px-4 py-3 text-lg text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
            />
            <select
              value={tenureType}
              onChange={(e) => setTenureType(e.target.value as "years" | "months")}
              className="rounded-xl border border-input-border bg-input px-4 py-3 text-lg text-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
            >
              <option value="years">Years</option>
              <option value="months">Months</option>
            </select>
          </div>
        </div>
      </div>

      <button
        onClick={calculate}
        className="mb-8 w-full rounded-xl bg-primary px-6 py-3.5 text-lg font-bold text-primary-foreground hover:bg-primary-hover sm:w-auto"
      >
        Calculate EMI
      </button>

      {result && (
        <div className="rounded-xl border border-border bg-card p-6 shadow-sm overflow-hidden">
          <div className="grid gap-6 sm:grid-cols-3">
            <div className="text-center sm:col-span-3 pb-6 border-b border-border">
              <p className="text-sm font-medium text-muted-foreground mb-1">Monthly EMI</p>
              <p className="text-4xl font-extrabold text-primary">{formatCurrency(result.emi)}</p>
            </div>
            
            <div className="text-center sm:col-span-3 grid sm:grid-cols-2 gap-4">
              <div className="rounded-xl bg-muted p-4">
                <p className="text-sm font-medium text-muted-foreground mb-1">Total Interest Payable</p>
                <p className="text-xl font-bold text-foreground">{formatCurrency(result.totalInterest)}</p>
              </div>
              
              <div className="rounded-xl bg-muted p-4">
                <p className="text-sm font-medium text-muted-foreground mb-1">Total Amount Payable</p>
                <p className="text-xl font-bold text-foreground">{formatCurrency(result.totalPayment)}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </ToolLayout>
  );
}
