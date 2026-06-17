"use client";

import React, { useState, useEffect } from "react";
import ToolLayout from "@/components/ToolLayout";

export default function GstCalculatorTool() {
  const [mode, setMode] = useState<"add" | "remove">("add");
  const [amount, setAmount] = useState<number>(1000);
  const [gstRate, setGstRate] = useState<number>(18);
  
  const [netAmount, setNetAmount] = useState(0);
  const [gstAmount, setGstAmount] = useState(0);
  const [totalAmount, setTotalAmount] = useState(0);

  useEffect(() => {
    calculateGst();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, amount, gstRate]);

  const calculateGst = () => {
    if (amount <= 0 || gstRate < 0) {
      setNetAmount(0);
      setGstAmount(0);
      setTotalAmount(0);
      return;
    }

    if (mode === "add") {
      // Amount is exclusive of GST. We need to add GST to it.
      const tax = (amount * gstRate) / 100;
      setNetAmount(amount);
      setGstAmount(tax);
      setTotalAmount(amount + tax);
    } else {
      // Amount is inclusive of GST. We need to remove GST from it.
      const tax = amount - (amount * (100 / (100 + gstRate)));
      setNetAmount(amount - tax);
      setGstAmount(tax);
      setTotalAmount(amount);
    }
  };

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(val);
  };

  return (
    <ToolLayout
      title="GST Calculator"
      description="Calculate Goods and Services Tax (GST) easily. Add or remove GST from your product prices in a single click."
      slug="gst-calculator"
      howToUse={[
        "Choose whether you want to Add GST (calculate total price) or Remove GST (find base price).",
        "Enter the Amount (price of the goods or services).",
        "Select the appropriate GST tax slab (e.g., 5%, 12%, 18%, 28%).",
        "View the breakdown of Net Amount, Total GST, and Gross Total."
      ]}
      features={[
        "Toggle between GST Exclusive (Add) and GST Inclusive (Remove)",
        "Pre-defined standard tax slabs",
        "Instant, accurate calculations",
        "Clear breakdown of CGST/SGST (assuming standard 50/50 split)"
      ]}
      faqs={[
        {
          question: "How do you calculate GST to add it?",
          answer: "To add GST, multiply the base amount by the GST rate divided by 100. (e.g., GST Amount = Base Amount × 18%). The total is the Base Amount plus the GST Amount."
        },
        {
          question: "How do you remove GST from a total amount?",
          answer: "To find the base price from a GST-inclusive amount, divide the total amount by (1 + GST rate / 100). (e.g., Base Amount = Total Amount / 1.18)."
        }
      ]}
    >
      <div className="mx-auto max-w-4xl space-y-8">
        
        {/* Mode Selector */}
        <div className="flex bg-surface p-1 rounded-2xl border border-border shadow-sm max-w-md mx-auto">
          <button
            onClick={() => setMode("add")}
            className={`flex-1 py-3 rounded-xl font-semibold text-sm transition-all ${
              mode === "add" 
                ? "bg-primary text-primary-foreground shadow-sm" 
                : "text-muted-foreground hover:bg-muted"
            }`}
          >
            Add GST (Exclusive)
          </button>
          <button
            onClick={() => setMode("remove")}
            className={`flex-1 py-3 rounded-xl font-semibold text-sm transition-all ${
              mode === "remove" 
                ? "bg-primary text-primary-foreground shadow-sm" 
                : "text-muted-foreground hover:bg-muted"
            }`}
          >
            Remove GST (Inclusive)
          </button>
        </div>

        <div className="grid md:grid-cols-2 gap-8 items-start">
          
          {/* Inputs */}
          <div className="rounded-3xl border border-border bg-surface p-6 sm:p-8 shadow-sm space-y-6">
            <h3 className="font-semibold text-foreground border-b border-border pb-2">Calculation Details</h3>
            
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                {mode === "add" ? "Net Amount (Before Tax)" : "Total Amount (After Tax)"}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <span className="text-muted-foreground font-semibold">₹</span>
                </div>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={amount}
                  onChange={(e) => setAmount(parseFloat(e.target.value) || 0)}
                  className="w-full rounded-xl border border-border bg-background py-3 pl-10 pr-4 font-mono text-lg text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-3">GST Tax Slab (%)</label>
              <div className="flex flex-wrap gap-3">
                {[0, 5, 12, 18, 28].map((rate) => (
                  <button
                    key={rate}
                    onClick={() => setGstRate(rate)}
                    className={`flex-1 min-w-[60px] py-2 rounded-xl border font-bold text-sm transition-colors ${
                      gstRate === rate
                        ? "bg-primary/10 border-primary/50 text-primary"
                        : "bg-background border-border text-muted-foreground hover:bg-muted"
                    }`}
                  >
                    {rate}%
                  </button>
                ))}
              </div>
              <div className="mt-4">
                <label className="text-xs text-muted-foreground">Custom Rate:</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={gstRate}
                  onChange={(e) => setGstRate(parseFloat(e.target.value) || 0)}
                  className="w-full mt-1 rounded-lg border border-border bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Results */}
          <div className="rounded-3xl border border-border bg-surface p-6 sm:p-8 shadow-sm flex flex-col h-full">
            <h3 className="font-semibold text-foreground border-b border-border pb-2 mb-6">Tax Breakdown</h3>
            
            <div className="space-y-4 flex-1">
              <div className="flex justify-between items-center p-3 rounded-xl bg-background border border-border/50">
                <span className="text-sm font-medium text-muted-foreground">Net Amount (Base Price)</span>
                <span className="font-mono font-bold text-foreground text-lg">{formatCurrency(netAmount)}</span>
              </div>
              
              <div className="flex justify-between items-center p-3 rounded-xl bg-destructive/5 border border-destructive/20">
                <div className="flex flex-col">
                  <span className="text-sm font-bold text-destructive">Total GST ({gstRate}%)</span>
                  <span className="text-xs text-destructive/70 mt-1">
                    CGST ({(gstRate/2)}%): {formatCurrency(gstAmount/2)}
                  </span>
                  <span className="text-xs text-destructive/70">
                    SGST ({(gstRate/2)}%): {formatCurrency(gstAmount/2)}
                  </span>
                </div>
                <span className="font-mono font-bold text-destructive text-lg">+{formatCurrency(gstAmount)}</span>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-border">
              <div className="flex justify-between items-center">
                <span className="text-sm font-bold text-foreground uppercase tracking-wider">Gross Total</span>
                <span className="font-mono font-black text-primary text-3xl">{formatCurrency(totalAmount)}</span>
              </div>
            </div>
          </div>

        </div>

      </div>
    </ToolLayout>
  );
}
