"use client";

import React, { useState, useEffect } from "react";
import ToolLayout from "@/components/ToolLayout";

export default function SalaryCalculatorTool() {
  const [baseAmount, setBaseAmount] = useState<number>(50);
  const [basePeriod, setBasePeriod] = useState<"hourly" | "daily" | "weekly" | "monthly" | "annually">("hourly");
  
  const [hoursPerWeek, setHoursPerWeek] = useState<number>(40);
  const [daysPerWeek, setDaysPerWeek] = useState<number>(5);
  const [weeksPerYear, setWeeksPerYear] = useState<number>(52);

  // Results
  const [hourly, setHourly] = useState(0);
  const [daily, setDaily] = useState(0);
  const [weekly, setWeekly] = useState(0);
  const [monthly, setMonthly] = useState(0);
  const [annually, setAnnually] = useState(0);

  useEffect(() => {
    calculateSalary();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [baseAmount, basePeriod, hoursPerWeek, daysPerWeek, weeksPerYear]);

  const calculateSalary = () => {
    if (baseAmount <= 0) {
      setHourly(0);
      setDaily(0);
      setWeekly(0);
      setMonthly(0);
      setAnnually(0);
      return;
    }

    let annualAmount = 0;

    // First convert everything to Annual to act as the base truth
    switch (basePeriod) {
      case "hourly":
        annualAmount = baseAmount * hoursPerWeek * weeksPerYear;
        break;
      case "daily":
        // Usually, daily means working days. So (baseAmount * daysPerWeek * weeksPerYear)
        annualAmount = baseAmount * daysPerWeek * weeksPerYear;
        break;
      case "weekly":
        annualAmount = baseAmount * weeksPerYear;
        break;
      case "monthly":
        annualAmount = baseAmount * 12;
        break;
      case "annually":
        annualAmount = baseAmount;
        break;
    }

    // Now calculate all periods from Annual
    setAnnually(annualAmount);
    setMonthly(annualAmount / 12);
    setWeekly(annualAmount / weeksPerYear);
    
    // Daily = Weekly / daysPerWeek
    setDaily((annualAmount / weeksPerYear) / daysPerWeek);
    
    // Hourly = Weekly / hoursPerWeek
    setHourly((annualAmount / weeksPerYear) / hoursPerWeek);
  };

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(val);
  };

  return (
    <ToolLayout
      title="Salary Calculator"
      description="Convert between hourly, daily, weekly, monthly, and annual salaries instantly. Understand your actual income breakdown."
      slug="salary-calculator"
      howToUse={[
        "Enter your base pay amount.",
        "Select the period for that amount (e.g., is it your Hourly wage or your Annual salary?).",
        "Adjust your standard working hours (e.g., 40 hours/week) and weeks worked per year.",
        "The calculator instantly updates all other pay periods on the right."
      ]}
      features={[
        "Bi-directional conversions (Hourly to Annual, Annual to Hourly)",
        "Customizable work weeks (e.g., 35-hour vs 40-hour weeks)",
        "Accounts for unpaid vacation time (Weeks per year)",
        "Instant responsive calculations"
      ]}
      faqs={[
        {
          question: "How many working weeks are in a year?",
          answer: "There are 52 weeks in a standard year. If you take 2 weeks of unpaid vacation, you should change the 'Weeks per Year' setting to 50 for a more accurate calculation."
        },
        {
          question: "How is the monthly salary calculated?",
          answer: "Monthly salary is calculated by taking the total Annual Salary and dividing it evenly by 12 months. This is more accurate than multiplying a weekly salary by 4, since most months are slightly longer than 4 weeks (4.33 weeks on average)."
        }
      ]}
    >
      <div className="mx-auto max-w-5xl grid lg:grid-cols-2 gap-8">
        
        {/* Input Configuration */}
        <div className="rounded-3xl border border-border bg-surface p-6 sm:p-8 shadow-sm space-y-8">
          <h3 className="font-semibold text-foreground border-b border-border pb-2">Your Earnings</h3>
          
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Pay Amount</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-muted-foreground font-semibold">
                $
              </div>
              <input
                type="number"
                min="0"
                step="any"
                value={baseAmount}
                onChange={(e) => setBaseAmount(parseFloat(e.target.value) || 0)}
                className="w-full rounded-xl border border-border bg-background py-3 pl-10 pr-4 font-bold text-xl text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Pay Period</label>
            <select
              value={basePeriod}
              onChange={(e) => setBasePeriod(e.target.value as any)}
              className="w-full rounded-xl border border-border bg-background px-4 py-3 font-medium text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            >
              <option value="hourly">Hourly</option>
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
              <option value="annually">Annually</option>
            </select>
          </div>

          <div className="pt-4 border-t border-border">
            <h4 className="text-sm font-medium text-foreground mb-4">Work Schedule Details</h4>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <label className="text-sm text-muted-foreground">Hours per Week</label>
                <input
                  type="number"
                  min="1"
                  max="168"
                  value={hoursPerWeek}
                  onChange={(e) => setHoursPerWeek(parseFloat(e.target.value) || 40)}
                  className="w-24 text-right rounded-lg border border-border bg-background px-3 py-1.5 text-sm focus:border-primary focus:outline-none"
                />
              </div>
              
              <div className="flex items-center justify-between">
                <label className="text-sm text-muted-foreground">Days per Week</label>
                <input
                  type="number"
                  min="1"
                  max="7"
                  value={daysPerWeek}
                  onChange={(e) => setDaysPerWeek(parseFloat(e.target.value) || 5)}
                  className="w-24 text-right rounded-lg border border-border bg-background px-3 py-1.5 text-sm focus:border-primary focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-between">
                <label className="text-sm text-muted-foreground">Weeks per Year</label>
                <input
                  type="number"
                  min="1"
                  max="52"
                  value={weeksPerYear}
                  onChange={(e) => setWeeksPerYear(parseFloat(e.target.value) || 52)}
                  className="w-24 text-right rounded-lg border border-border bg-background px-3 py-1.5 text-sm focus:border-primary focus:outline-none"
                />
              </div>
              <p className="text-xs text-muted-foreground text-right mt-1">
                Standard is 52. Reduce this to account for unpaid time off.
              </p>
            </div>
          </div>
        </div>

        {/* Breakdown Results */}
        <div className="rounded-3xl border border-border bg-surface p-6 sm:p-8 shadow-sm flex flex-col h-full">
          <h3 className="font-semibold text-foreground border-b border-border pb-2 mb-6">Income Breakdown</h3>
          
          <div className="space-y-4 flex-1">
            
            <div className={`flex justify-between items-center p-4 rounded-xl border transition-colors ${basePeriod === 'hourly' ? 'bg-primary/5 border-primary/30' : 'bg-background border-border/50'}`}>
              <div className="flex flex-col">
                <span className="text-sm font-bold text-foreground">Hourly</span>
                <span className="text-xs text-muted-foreground">{hoursPerWeek} hrs/week</span>
              </div>
              <span className="font-mono font-bold text-primary text-xl">{formatCurrency(hourly)}</span>
            </div>

            <div className={`flex justify-between items-center p-4 rounded-xl border transition-colors ${basePeriod === 'daily' ? 'bg-primary/5 border-primary/30' : 'bg-background border-border/50'}`}>
              <div className="flex flex-col">
                <span className="text-sm font-bold text-foreground">Daily</span>
                <span className="text-xs text-muted-foreground">{daysPerWeek} days/week</span>
              </div>
              <span className="font-mono font-bold text-foreground text-xl">{formatCurrency(daily)}</span>
            </div>

            <div className={`flex justify-between items-center p-4 rounded-xl border transition-colors ${basePeriod === 'weekly' ? 'bg-primary/5 border-primary/30' : 'bg-background border-border/50'}`}>
              <div className="flex flex-col">
                <span className="text-sm font-bold text-foreground">Weekly</span>
                <span className="text-xs text-muted-foreground">{weeksPerYear} weeks/year</span>
              </div>
              <span className="font-mono font-bold text-foreground text-xl">{formatCurrency(weekly)}</span>
            </div>

            <div className={`flex justify-between items-center p-4 rounded-xl border transition-colors ${basePeriod === 'monthly' ? 'bg-primary/5 border-primary/30' : 'bg-background border-border/50'}`}>
              <div className="flex flex-col">
                <span className="text-sm font-bold text-foreground">Monthly</span>
                <span className="text-xs text-muted-foreground">12 months/year</span>
              </div>
              <span className="font-mono font-bold text-foreground text-xl">{formatCurrency(monthly)}</span>
            </div>

          </div>

          <div className={`mt-6 pt-6 border-t border-border flex justify-between items-center p-6 rounded-2xl ${basePeriod === 'annually' ? 'bg-primary/10 border border-primary/20' : 'bg-muted/30 border border-transparent'}`}>
            <div className="flex flex-col">
              <span className="text-sm font-bold text-foreground uppercase tracking-wider">Annual Salary</span>
              <span className="text-xs text-muted-foreground mt-1">Gross Income (Pre-tax)</span>
            </div>
            <span className="font-mono font-black text-foreground text-3xl">{formatCurrency(annually)}</span>
          </div>

        </div>

      </div>
    </ToolLayout>
  );
}
