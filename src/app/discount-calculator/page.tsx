"use client";

import { useState, useMemo } from "react";
import ToolLayout from "@/components/ToolLayout";

export default function DiscountCalculatorPage() {
  const [priceStr, setPriceStr] = useState("100");
  const [discount1Str, setDiscount1Str] = useState("20");
  const [discount2Str, setDiscount2Str] = useState("0");
  const [taxStr, setTaxStr] = useState("0");

  const { amountSaved, priceAfterDiscount, taxAmount, finalPrice, originalPrice } = useMemo(() => {
    const p = parseFloat(priceStr);
    const d1 = parseFloat(discount1Str);
    const d2 = parseFloat(discount2Str);
    const t = parseFloat(taxStr);

    if (isNaN(p) || p < 0) {
      return { amountSaved: 0, priceAfterDiscount: 0, taxAmount: 0, finalPrice: 0, originalPrice: 0 };
    }

    const safeD1 = isNaN(d1) || d1 < 0 ? 0 : d1;
    const safeD2 = isNaN(d2) || d2 < 0 ? 0 : d2;
    const safeT = isNaN(t) || t < 0 ? 0 : t;

    // First discount
    const saved1 = p * (safeD1 / 100);
    const priceAfterD1 = p - saved1;

    // Second (extra) discount is applied to the already discounted price
    const saved2 = priceAfterD1 * (safeD2 / 100);
    const finalPriceBeforeTax = priceAfterD1 - saved2;

    const totalSaved = saved1 + saved2;

    // Tax is applied to the final discounted price
    const taxAmt = finalPriceBeforeTax * (safeT / 100);
    const finalTotal = finalPriceBeforeTax + taxAmt;

    return {
      amountSaved: totalSaved,
      priceAfterDiscount: finalPriceBeforeTax,
      taxAmount: taxAmt,
      finalPrice: finalTotal,
      originalPrice: p
    };
  }, [priceStr, discount1Str, discount2Str, taxStr]);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  };

  const savingsPercent = originalPrice > 0 ? (amountSaved / originalPrice) * 100 : 0;

  return (
    <ToolLayout
      title="Advanced Discount Calculator"
      description="Calculate the final price after multiple percentage discounts and sales tax. Instantly find out exactly how much money you are saving."
      slug="discount-calculator"
      howToUse={[
        "Step 1: Use the slider or text box to enter the Original Price of the item.",
        "Step 2: Enter the primary Discount Percentage (e.g. 20%).",
        "Step 3: (Optional) Enter an Extra Discount if the store is running an 'Extra 10% off' promotion.",
        "Step 4: (Optional) Enter your local Sales Tax.",
        "Step 5: The calculator will instantly update your Final Price and Total Savings in real-time."
      ]}
      features={[
        "Double Discount Support: Easily calculate stacked discounts (e.g. 20% off + an extra 10% off at the register).",
        "Real-Time Analytics: Instantly updates as you drag the sliders.",
        "Sales Tax Integration: Accurately calculates your final out-of-pocket cost including tax.",
        "Visual Savings Card: Clearly displays exactly how much cash you are keeping in your wallet.",
        "100% Client-Side Private: Fast, secure, and works completely offline."
      ]}
      faqs={[
        {
          question: "Is tax applied before or after the discount?",
          answer: "In most places, sales tax is applied to the price of the item AFTER the discount has been taken off. This calculator applies the tax to the post-discount price to ensure perfect accuracy."
        },
        {
          question: "How do stacked (double) discounts work?",
          answer: "If a store offers '20% off, plus an extra 10% off', it is NOT a 30% discount. The first 20% is taken off the original price, and the extra 10% is taken off the NEW discounted price. This calculator handles that complex math automatically for you."
        },
        {
          question: "How do you calculate a discount manually?",
          answer: "Multiply the original price by the discount percentage divided by 100. For example, a 20% discount on a $50 item is: 50 x (20/100) = $10 saved."
        }
      ]}
    >
      <div className="flex flex-col gap-8 max-w-6xl mx-auto w-full items-start">
        
        <div className="grid lg:grid-cols-12 gap-8 w-full">
           
           {/* Left Controls */}
           <div className="lg:col-span-5 flex flex-col gap-6 bg-card p-6 sm:p-8 rounded-[40px] border border-border shadow-lg h-fit">
             <h3 className="text-xl font-black text-foreground mb-2 flex items-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-primary"><path d="M12 2v20"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
                Item Details
             </h3>

             {/* Original Price */}
             <div className="flex flex-col gap-4">
                <div className="flex justify-between items-end">
                   <label className="text-sm font-bold text-foreground uppercase tracking-widest">Original Price</label>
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
                   type="range" min="1" max="5000" step="1" 
                   value={priceStr} 
                   onChange={(e) => setPriceStr(e.target.value)}
                   className="w-full accent-primary"
                />
             </div>

             {/* Primary Discount */}
             <div className="flex flex-col gap-4">
                <div className="flex justify-between items-end">
                   <label className="text-sm font-bold text-foreground uppercase tracking-widest text-success">Discount (%)</label>
                   <div className="relative w-1/3">
                     <span className="absolute right-4 top-1/2 -translate-y-1/2 font-black text-success">%</span>
                     <input
                       type="number"
                       value={discount1Str}
                       onChange={(e) => setDiscount1Str(e.target.value)}
                       className="w-full bg-input border-2 border-input-border rounded-xl py-2 pl-4 pr-8 font-mono font-bold text-foreground focus:border-success focus:outline-none text-right"
                     />
                   </div>
                </div>
                <input 
                   type="range" min="0" max="100" step="1" 
                   value={discount1Str} 
                   onChange={(e) => setDiscount1Str(e.target.value)}
                   className="w-full accent-success"
                />
             </div>

             {/* Extra Discount */}
             <div className="flex flex-col gap-4">
                <div className="flex justify-between items-end">
                   <div className="flex flex-col">
                      <label className="text-sm font-bold text-foreground uppercase tracking-widest text-[#0ea5e9]">Extra Discount</label>
                      <span className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold">Applied to new price</span>
                   </div>
                   <div className="relative w-1/3">
                     <span className="absolute right-4 top-1/2 -translate-y-1/2 font-black text-[#0ea5e9]">%</span>
                     <input
                       type="number"
                       value={discount2Str}
                       onChange={(e) => setDiscount2Str(e.target.value)}
                       className="w-full bg-input border-2 border-input-border rounded-xl py-2 pl-4 pr-8 font-mono font-bold text-foreground focus:border-[#0ea5e9] focus:outline-none text-right"
                     />
                   </div>
                </div>
                <input 
                   type="range" min="0" max="100" step="1" 
                   value={discount2Str} 
                   onChange={(e) => setDiscount2Str(e.target.value)}
                   className="w-full accent-[#0ea5e9]"
                />
             </div>

             {/* Tax */}
             <div className="flex flex-col gap-4 border-t border-border pt-4">
                <div className="flex justify-between items-end">
                   <label className="text-sm font-bold text-foreground uppercase tracking-widest text-danger">Sales Tax</label>
                   <div className="relative w-1/3">
                     <span className="absolute right-4 top-1/2 -translate-y-1/2 font-black text-danger">%</span>
                     <input
                       type="number"
                       value={taxStr}
                       onChange={(e) => setTaxStr(e.target.value)}
                       className="w-full bg-input border-2 border-input-border rounded-xl py-2 pl-4 pr-8 font-mono font-bold text-foreground focus:border-danger focus:outline-none text-right"
                     />
                   </div>
                </div>
                <input 
                   type="range" min="0" max="25" step="0.1" 
                   value={taxStr} 
                   onChange={(e) => setTaxStr(e.target.value)}
                   className="w-full accent-danger"
                />
             </div>

           </div>

           {/* Right Results */}
           <div className="lg:col-span-7 flex flex-col gap-6">
              
              <div className="bg-primary/10 border-2 border-primary/20 p-8 rounded-[40px] flex flex-col items-center justify-center text-center shadow-lg relative overflow-hidden h-64">
                 <div className="absolute -top-10 -right-10 opacity-10 pointer-events-none">
                    <svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></svg>
                 </div>
                 <span className="text-xs font-black uppercase tracking-widest text-primary mb-2 z-10">Final Out-Of-Pocket Cost</span>
                 <span className="text-6xl sm:text-8xl font-black text-primary z-10">{formatCurrency(finalPrice)}</span>
              </div>

              <div className="grid sm:grid-cols-2 gap-6">
                 
                 <div className="bg-success/10 border-2 border-success/20 p-6 rounded-3xl shadow-sm flex flex-col justify-center relative overflow-hidden">
                    <div className="absolute top-1/2 -translate-y-1/2 right-6 opacity-20">
                       <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-success"><path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/></svg>
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-widest text-success mb-1">Total Money Saved</span>
                    <span className="text-4xl font-black text-success mb-2">{formatCurrency(amountSaved)}</span>
                    <div className="flex items-center gap-2">
                       <span className="bg-success text-white text-xs font-black px-2 py-1 rounded-md">-{savingsPercent.toFixed(1)}%</span>
                       <span className="text-[10px] font-bold text-success uppercase tracking-widest">Effective Discount</span>
                    </div>
                 </div>

                 <div className="flex flex-col gap-3">
                    <div className="bg-card border border-border px-6 py-4 rounded-2xl shadow-sm flex justify-between items-center h-full">
                       <div className="flex flex-col">
                          <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1">Original Price</span>
                          <span className="text-xl font-black text-foreground line-through opacity-70">{formatCurrency(originalPrice)}</span>
                       </div>
                    </div>
                    <div className="bg-card border border-border px-6 py-4 rounded-2xl shadow-sm flex justify-between items-center h-full">
                       <div className="flex flex-col">
                          <span className="text-[10px] font-black uppercase tracking-widest text-danger mb-1">Tax Amount Added</span>
                          <span className="text-xl font-black text-danger">+{formatCurrency(taxAmount)}</span>
                       </div>
                    </div>
                 </div>

              </div>

           </div>
        </div>

      </div>
    </ToolLayout>
  );
}
