"use client";

import { useState } from "react";
import ToolLayout from "@/components/ToolLayout";

export default function DiscountCalculatorPage() {
  const [price, setPrice] = useState("");
  const [discount, setDiscount] = useState("");
  const [tax, setTax] = useState("");
  
  const [result, setResult] = useState<{
    amountSaved: number;
    priceAfterDiscount: number;
    taxAmount: number;
    finalPrice: number;
  } | null>(null);

  const calculate = () => {
    const p = parseFloat(price);
    const d = parseFloat(discount);
    const t = parseFloat(tax) || 0; // Tax is optional

    if (isNaN(p) || isNaN(d) || p < 0 || d < 0 || t < 0) {
      return;
    }

    const amountSaved = p * (d / 100);
    const priceAfterDiscount = p - amountSaved;
    const taxAmount = priceAfterDiscount * (t / 100);
    const finalPrice = priceAfterDiscount + taxAmount;

    setResult({
      amountSaved,
      priceAfterDiscount,
      taxAmount,
      finalPrice,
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
      title="Discount Calculator"
      description="Calculate the final price after a percentage discount and optionally apply tax. Find out exactly how much you're saving."
      slug="discount-calculator"
      howToUse={[
        "Enter the original price of the item before any discounts.",
        "Enter the percentage discount (e.g., 20 for 20% off).",
        "Optionally, enter the sales tax percentage to be applied after the discount.",
        "Click the 'Calculate' button to see your final price and exactly how much you saved.",
      ]}
      features={[
        "Instantly calculate the final price after discount",
        "See the exact amount of money you save",
        "Optionally factor in sales tax (applied after discount)",
        "Works offline and is completely free",
      ]}
      faqs={[
        {
          question: "Is tax applied before or after the discount?",
          answer: "In most places, sales tax is applied to the price of the item after the discount has been taken off. This calculator applies the tax to the post-discount price.",
        },
        {
          question: "How do you calculate a discount percentage?",
          answer: "To calculate a discount manually, multiply the original price by the discount percentage divided by 100. For example, a 20% discount on a $50 item is: 50 x (20/100) = $10 saved.",
        }
      ]}
    >
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="price" className="mb-1 block text-sm font-medium text-muted-foreground">
            Original Price
          </label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-muted-foreground">$</span>
            <input
              id="price"
              type="number"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="100"
              className="w-full rounded-xl border border-input-border bg-input py-3 pl-8 pr-4 text-lg text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label htmlFor="discount" className="mb-1 block text-sm font-medium text-muted-foreground">
            Discount (%)
          </label>
          <input
            id="discount"
            type="number"
            value={discount}
            onChange={(e) => setDiscount(e.target.value)}
            placeholder="20"
            className="w-full rounded-xl border border-input-border bg-input px-4 py-3 text-lg text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="tax" className="mb-1 block text-sm font-medium text-muted-foreground">
            Tax (%) <span className="text-xs opacity-70">(Optional)</span>
          </label>
          <input
            id="tax"
            type="number"
            value={tax}
            onChange={(e) => setTax(e.target.value)}
            placeholder="8.5"
            className="w-full rounded-xl border border-input-border bg-input px-4 py-3 text-lg text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
          />
        </div>
      </div>

      <button
        onClick={calculate}
        className="mb-8 w-full rounded-xl bg-primary px-6 py-3.5 text-lg font-bold text-primary-foreground hover:bg-primary-hover sm:w-auto"
      >
        Calculate Discount
      </button>

      {result && (
        <div className="rounded-xl border border-border bg-card p-6 shadow-sm overflow-hidden">
          <div className="grid gap-6 sm:grid-cols-2">
            <div className="text-center sm:col-span-2 pb-6 border-b border-border">
              <p className="text-sm font-medium text-muted-foreground mb-1">Final Price</p>
              <p className="text-5xl font-extrabold text-primary">{formatCurrency(result.finalPrice)}</p>
            </div>
            
            <div className="rounded-xl bg-muted p-4 text-center">
              <p className="text-sm font-medium text-muted-foreground mb-1">You Save</p>
              <p className="text-2xl font-bold text-green-500">{formatCurrency(result.amountSaved)}</p>
            </div>
            
            <div className="rounded-xl bg-muted p-4 text-center">
              <p className="text-sm font-medium text-muted-foreground mb-1">Tax Amount</p>
              <p className="text-2xl font-bold text-foreground">{formatCurrency(result.taxAmount)}</p>
            </div>
          </div>
        </div>
      )}
    </ToolLayout>
  );
}
