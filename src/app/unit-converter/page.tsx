"use client";

import { useState, useEffect } from "react";
import ToolLayout from "@/components/ToolLayout";

// Unit conversions based on a base unit for each category
const UNITS = {
  Length: {
    base: "meter",
    units: {
      "meter": 1,
      "kilometer": 1000,
      "centimeter": 0.01,
      "millimeter": 0.001,
      "mile": 1609.344,
      "yard": 0.9144,
      "foot": 0.3048,
      "inch": 0.0254,
    }
  },
  Weight: {
    base: "gram",
    units: {
      "gram": 1,
      "kilogram": 1000,
      "milligram": 0.001,
      "metric ton": 1000000,
      "pound": 453.59237,
      "ounce": 28.34952,
    }
  },
  "Data Storage": {
    base: "byte",
    units: {
      "byte": 1,
      "kilobyte (KB)": 1024,
      "megabyte (MB)": 1048576,
      "gigabyte (GB)": 1073741824,
      "terabyte (TB)": 1099511627776,
    }
  }
};

type Category = keyof typeof UNITS | "Temperature";

export default function UnitConverterPage() {
  const [category, setCategory] = useState<Category>("Length");
  
  // States for the two inputs
  const [value1, setValue1] = useState<string>("1");
  const [unit1, setUnit1] = useState<string>("meter");
  
  const [value2, setValue2] = useState<string>("100");
  const [unit2, setUnit2] = useState<string>("centimeter");

  // When category changes, reset the selected units
  useEffect(() => {
    if (category === "Temperature") {
      setUnit1("celsius");
      setUnit2("fahrenheit");
      setValue1("0");
      setValue2("32");
    } else {
      const keys = Object.keys(UNITS[category].units);
      setUnit1(keys[0]);
      setUnit2(keys[1]);
      setValue1("1");
      // Compute the initial value for value2 based on the default units
      const ratio = UNITS[category].units[keys[0] as keyof typeof UNITS[typeof category]["units"]] / UNITS[category].units[keys[1] as keyof typeof UNITS[typeof category]["units"]];
      setValue2(String(1 * ratio));
    }
  }, [category]);

  const convert = (val: number, fromUnit: string, toUnit: string, cat: Category): number => {
    if (cat === "Temperature") {
      // Temperature requires special formulas
      if (fromUnit === toUnit) return val;
      if (fromUnit === "celsius" && toUnit === "fahrenheit") return (val * 9/5) + 32;
      if (fromUnit === "celsius" && toUnit === "kelvin") return val + 273.15;
      if (fromUnit === "fahrenheit" && toUnit === "celsius") return (val - 32) * 5/9;
      if (fromUnit === "fahrenheit" && toUnit === "kelvin") return (val - 32) * 5/9 + 273.15;
      if (fromUnit === "kelvin" && toUnit === "celsius") return val - 273.15;
      if (fromUnit === "kelvin" && toUnit === "fahrenheit") return (val - 273.15) * 9/5 + 32;
      return val;
    } else {
      // Standard ratio conversion
      const catData = UNITS[cat];
      const fromRatio = catData.units[fromUnit as keyof typeof catData.units];
      const toRatio = catData.units[toUnit as keyof typeof catData.units];
      // Convert to base, then to target
      const baseValue = val * fromRatio;
      return baseValue / toRatio;
    }
  };

  const handleValue1Change = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setValue1(val);
    const num = parseFloat(val);
    if (!isNaN(num)) {
      const res = convert(num, unit1, unit2, category);
      // Format to avoid super long decimals
      setValue2(Number(res.toFixed(8)).toString());
    } else {
      setValue2("");
    }
  };

  const handleValue2Change = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setValue2(val);
    const num = parseFloat(val);
    if (!isNaN(num)) {
      const res = convert(num, unit2, unit1, category);
      setValue1(Number(res.toFixed(8)).toString());
    } else {
      setValue1("");
    }
  };

  const handleUnit1Change = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newUnit = e.target.value;
    setUnit1(newUnit);
    const num = parseFloat(value1);
    if (!isNaN(num)) {
      const res = convert(num, newUnit, unit2, category);
      setValue2(Number(res.toFixed(8)).toString());
    }
  };

  const handleUnit2Change = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newUnit = e.target.value;
    setUnit2(newUnit);
    const num = parseFloat(value1);
    if (!isNaN(num)) {
      const res = convert(num, unit1, newUnit, category);
      setValue2(Number(res.toFixed(8)).toString());
    }
  };

  const swap = () => {
    const tempUnit = unit1;
    setUnit1(unit2);
    setUnit2(tempUnit);
    
    const tempVal = value1;
    setValue1(value2);
    setValue2(tempVal);
  };

  return (
    <ToolLayout
      title="Unit Converter"
      description="Instantly convert length, weight, temperature, and data storage units. Fast, free, and completely online."
      slug="unit-converter"
      howToUse={[
        "Step 1: Select your measurement category from the top tabs (e.g., Length, Weight, Temperature, Data Storage).",
        "Step 2: Select the starting unit you are converting FROM using the left dropdown menu.",
        "Step 3: Select the target unit you want to convert TO using the right dropdown menu.",
        "Step 4: Type your number into the left input box. The exact conversion will instantly appear in the right box as you type.",
        "Step 5: You can also type backwards! Entering a number in the right box will instantly convert it to the left box.",
        "Step 6: Click the Swap button (↕️) in the middle to flip the units quickly without having to use the dropdowns again.",
      ]}
      features={[
        "Supports comprehensive Length, Weight, Temperature, and Data Storage conversions",
        "Two-way instant conversion—type in either box and watch the other update in real-time",
        "Highly precise decimal mathematics computing up to 8 decimal places",
        "Seamless one-click unit swapping for rapid calculations",
        "Beautiful, distraction-free modern interface with large, easy-to-tap inputs",
        "Works flawlessly across Metric and Imperial measurement systems",
        "100% Client-side processing ensures zero latency and immediate results",
        "Fully functional offline—once the page loads, you don't need internet to convert",
      ]}
      faqs={[
        {
          question: "How accurate is this Unit Converter?",
          answer:
            "Our tool uses standard international, mathematically exact ratios for length, weight, and data. For temperatures, we use the precise scientific formulas. It calculates precision up to 8 decimal places, making it suitable for engineering, cooking, and academic use.",
        },
        {
          question: "Does it support both Metric and Imperial systems?",
          answer:
            "Yes! You can seamlessly convert between Metric (Meters, Kilograms, Celsius) and Imperial (Miles, Pounds, Fahrenheit) within the same category without any issues.",
        },
        {
          question: "How do I convert Celsius to Fahrenheit?",
          answer:
            "Simply click the 'Temperature' tab at the top. Set the left dropdown to 'Celsius' and the right dropdown to 'Fahrenheit'. Type your degrees into the left box, and you'll instantly see the Fahrenheit conversion.",
        },
        {
          question: "Is there a limit to how large the numbers can be?",
          answer:
            "There are no artificial limits. You can convert massive astronomical numbers or microscopic decimal fractions, and our JavaScript engine will handle the math instantly.",
        },
        {
          question: "Can I use this unit converter offline?",
          answer:
            "Yes. Because all the mathematical logic is handled directly within your browser, you can load this page on your phone, lose your internet connection, and the converter will continue to work perfectly.",
        },
        {
          question: "What is a Terabyte (TB)?",
          answer:
            "Under the Data Storage tab, you can convert digital information sizes. A Terabyte (TB) is exactly 1,024 Gigabytes (GB). Our tool uses the standard binary prefixes (base 1024) used by Windows and most operating systems.",
        }
      ]}
    >
      <div className="flex flex-col gap-6 max-w-2xl mx-auto w-full">
        {/* Category Tabs */}
        <div className="flex flex-wrap gap-2 justify-center rounded-xl border border-border bg-surface p-2">
          {(["Length", "Weight", "Temperature", "Data Storage"] as Category[]).map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                category === cat ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Converter Body */}
        <div className="flex flex-col gap-4 rounded-xl border border-border bg-card p-6 shadow-sm">
          {/* Input 1 */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center rounded-xl border border-input-border bg-input overflow-hidden focus-within:border-primary focus-within:ring-1 focus-within:ring-primary/50">
              <input
                type="number"
                value={value1}
                onChange={handleValue1Change}
                className="w-full flex-1 bg-transparent px-4 py-4 text-xl font-medium text-foreground focus:outline-none"
              />
              <select
                value={unit1}
                onChange={handleUnit1Change}
                className="bg-surface px-4 py-4 text-sm font-medium text-foreground border-l border-input-border focus:outline-none cursor-pointer"
              >
                {category === "Temperature" ? (
                  <>
                    <option value="celsius">Celsius</option>
                    <option value="fahrenheit">Fahrenheit</option>
                    <option value="kelvin">Kelvin</option>
                  </>
                ) : (
                  Object.keys(UNITS[category].units).map((u) => (
                    <option key={u} value={u} className="capitalize">{u}</option>
                  ))
                )}
              </select>
            </div>
          </div>

          {/* Swap Button */}
          <div className="flex justify-center -my-2 relative z-10">
            <button
              onClick={swap}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-surface text-muted-foreground transition-transform hover:bg-muted hover:text-foreground active:scale-95 shadow-sm"
              title="Swap Units"
            >
              ↕️
            </button>
          </div>

          {/* Input 2 */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center rounded-xl border border-input-border bg-input overflow-hidden focus-within:border-primary focus-within:ring-1 focus-within:ring-primary/50">
              <input
                type="number"
                value={value2}
                onChange={handleValue2Change}
                className="w-full flex-1 bg-transparent px-4 py-4 text-xl font-medium text-foreground focus:outline-none"
              />
              <select
                value={unit2}
                onChange={handleUnit2Change}
                className="bg-surface px-4 py-4 text-sm font-medium text-foreground border-l border-input-border focus:outline-none cursor-pointer"
              >
                {category === "Temperature" ? (
                  <>
                    <option value="celsius">Celsius</option>
                    <option value="fahrenheit">Fahrenheit</option>
                    <option value="kelvin">Kelvin</option>
                  </>
                ) : (
                  Object.keys(UNITS[category].units).map((u) => (
                    <option key={u} value={u} className="capitalize">{u}</option>
                  ))
                )}
              </select>
            </div>
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
