"use client";

import { useState } from "react";
import ToolLayout from "@/components/ToolLayout";

export default function LoanCalculatorPage() {
  const [price, setPrice] = useState("");
  const [downPayment, setDownPayment] = useState("");
  const [rate, setRate] = useState("");
  const [term, setTerm] = useState("");
  
  const [result, setResult] = useState<{
    monthlyPayment: number;
    principal: number;
    totalInterest: number;
    totalPaid: number;
  } | null>(null);

  const calculate = () => {
    const p = parseFloat(price);
    const dp = parseFloat(downPayment) || 0;
    const r = parseFloat(rate);
    const t = parseFloat(term);

    if (isNaN(p) || isNaN(r) || isNaN(t) || p <= 0 || r <= 0 || t <= 0) {
      return;
    }

    const principal = Math.max(0, p - dp);
    const months = t * 12;
    const monthlyRate = r / 12 / 100;
    
    let monthlyPayment = 0;
    let totalPaid = 0;
    let totalInterest = 0;

    if (principal > 0) {
      monthlyPayment = (principal * monthlyRate * Math.pow(1 + monthlyRate, months)) / (Math.pow(1 + monthlyRate, months) - 1);
      totalPaid = monthlyPayment * months;
      totalInterest = totalPaid - principal;
    }

    setResult({
      monthlyPayment,
      principal,
      totalInterest,
      totalPaid,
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
      title="Loan Calculator"
      description="Calculate loan payments, total interest, and see exactly how much your loan will cost you over time. Perfect for auto and personal loans."
      slug="loan-calculator"
      howToUse={[
        "Enter the total purchase price or loan amount.",
        "Optionally, enter any down payment or trade-in value.",
        "Enter the annual interest rate (%).",
        "Enter the loan term in years.",
        "Click 'Calculate Loan' to see your monthly payment and total costs.",
      ]}
      features={[
        "Calculate monthly payments for auto, personal, or home loans",
        "Factor in down payments or trade-in values",
        "See exactly how much interest you will pay over the life of the loan",
        "View the total amount paid out of pocket",
        "Works completely offline and is 100% free",
      ]}
      faqs={[
        {
          question: "How does a down payment affect my loan?",
          answer: "A down payment reduces the principal amount you need to borrow. This directly lowers your monthly payment and significantly reduces the total interest you will pay over the life of the loan.",
        },
        {
          question: "What is an Auto Loan?",
          answer: "An auto loan is a secured loan specifically used to purchase a vehicle. The vehicle itself serves as collateral for the loan.",
        },
        {
          question: "Can I use this for personal loans?",
          answer: "Yes, this calculator works perfectly for personal loans. Just leave the Down Payment field blank (or zero) and enter your loan amount, rate, and term.",
        }
      ]}
    >
      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="price" className="mb-1 block text-sm font-medium text-muted-foreground">
            Purchase Price / Loan Amount
          </label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-muted-foreground">$</span>
            <input
              id="price"
              type="number"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="e.g., 25000"
              className="w-full rounded-xl border border-input-border bg-input py-3 pl-8 pr-4 text-lg text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label htmlFor="downPayment" className="mb-1 block text-sm font-medium text-muted-foreground">
            Down Payment <span className="text-xs opacity-70">(Optional)</span>
          </label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-muted-foreground">$</span>
            <input
              id="downPayment"
              type="number"
              value={downPayment}
              onChange={(e) => setDownPayment(e.target.value)}
              placeholder="e.g., 5000"
              className="w-full rounded-xl border border-input-border bg-input py-3 pl-8 pr-4 text-lg text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label htmlFor="rate" className="mb-1 block text-sm font-medium text-muted-foreground">
            Interest Rate (%)
          </label>
          <input
            id="rate"
            type="number"
            value={rate}
            onChange={(e) => setRate(e.target.value)}
            placeholder="e.g., 5.5"
            className="w-full rounded-xl border border-input-border bg-input px-4 py-3 text-lg text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="term" className="mb-1 block text-sm font-medium text-muted-foreground">
            Loan Term (Years)
          </label>
          <input
            id="term"
            type="number"
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            placeholder="e.g., 5"
            className="w-full rounded-xl border border-input-border bg-input px-4 py-3 text-lg text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
          />
        </div>
      </div>

      <button
        onClick={calculate}
        className="mb-8 w-full rounded-xl bg-primary px-6 py-3.5 text-lg font-bold text-primary-foreground hover:bg-primary-hover sm:w-auto"
      >
        Calculate Loan
      </button>

      {result && (
        <div className="rounded-xl border border-border bg-card p-6 shadow-sm overflow-hidden">
          <div className="grid gap-6 sm:grid-cols-2">
            <div className="text-center sm:col-span-2 pb-6 border-b border-border">
              <p className="text-sm font-medium text-muted-foreground mb-1">Estimated Monthly Payment</p>
              <p className="text-4xl sm:text-5xl font-extrabold text-primary">{formatCurrency(result.monthlyPayment)}</p>
            </div>
            
            <div className="rounded-xl bg-muted p-4 text-center sm:col-span-2">
              <p className="text-sm font-medium text-muted-foreground mb-1">Principal Borrowed</p>
              <p className="text-2xl font-bold text-foreground">{formatCurrency(result.principal)}</p>
            </div>
            
            <div className="rounded-xl bg-destructive/10 p-4 text-center">
              <p className="text-sm font-medium text-muted-foreground mb-1">Total Interest Paid</p>
              <p className="text-2xl font-bold text-destructive">{formatCurrency(result.totalInterest)}</p>
            </div>
            
            <div className="rounded-xl bg-primary/10 p-4 text-center">
              <p className="text-sm font-medium text-muted-foreground mb-1">Total Cost of Loan</p>
              <p className="text-2xl font-bold text-primary">{formatCurrency(result.totalPaid)}</p>
              <p className="text-xs text-muted-foreground mt-1">(Principal + Interest)</p>
            </div>
          </div>
        </div>
      )}
    </ToolLayout>
  );
}
