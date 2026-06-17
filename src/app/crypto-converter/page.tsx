"use client";

import React, { useState, useEffect } from "react";
import ToolLayout from "@/components/ToolLayout";

// Standard top cryptocurrencies
const CRYPTOS = [
  { id: "bitcoin", symbol: "BTC", name: "Bitcoin" },
  { id: "ethereum", symbol: "ETH", name: "Ethereum" },
  { id: "tether", symbol: "USDT", name: "Tether" },
  { id: "binancecoin", symbol: "BNB", name: "BNB" },
  { id: "solana", symbol: "SOL", name: "Solana" },
  { id: "ripple", symbol: "XRP", name: "XRP" },
  { id: "usd-coin", symbol: "USDC", name: "USDC" },
  { id: "cardano", symbol: "ADA", name: "Cardano" },
  { id: "avalanche-2", symbol: "AVAX", name: "Avalanche" },
  { id: "dogecoin", symbol: "DOGE", name: "Dogecoin" }
];

// Standard top fiat currencies
const FIATS = [
  { id: "usd", symbol: "$", name: "US Dollar" },
  { id: "eur", symbol: "€", name: "Euro" },
  { id: "gbp", symbol: "£", name: "British Pound" },
  { id: "jpy", symbol: "¥", name: "Japanese Yen" },
  { id: "inr", symbol: "₹", name: "Indian Rupee" },
  { id: "aud", symbol: "$", name: "Australian Dollar" },
  { id: "cad", symbol: "$", name: "Canadian Dollar" },
  { id: "chf", symbol: "CHF", name: "Swiss Franc" }
];

// Fallback static rates if API fails
const FALLBACK_RATES: Record<string, number> = {
  "bitcoin": 65000,
  "ethereum": 3500,
  "tether": 1,
  "binancecoin": 600,
  "solana": 150,
  "ripple": 0.5,
  "usd-coin": 1,
  "cardano": 0.45,
  "avalanche-2": 35,
  "dogecoin": 0.15
};

export default function CryptoConverterTool() {
  const [amount, setAmount] = useState<number>(1);
  
  // Convert from Crypto to Fiat by default
  const [fromCurrency, setFromCurrency] = useState(CRYPTOS[0].id);
  const [toCurrency, setToCurrency] = useState(FIATS[0].id);
  
  const [rates, setRates] = useState<Record<string, Record<string, number>>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [convertedAmount, setConvertedAmount] = useState<number>(0);

  // Fetch rates
  useEffect(() => {
    const fetchRates = async () => {
      setIsLoading(true);
      try {
        const cryptoIds = CRYPTOS.map(c => c.id).join(",");
        const fiatIds = FIATS.map(f => f.id).join(",");
        
        // Coingecko API
        const res = await fetch(`https://api.coingecko.com/api/v3/simple/price?ids=${cryptoIds}&vs_currencies=${fiatIds}`);
        
        if (!res.ok) {
          throw new Error("Rate limit exceeded or API error");
        }
        
        const data = await res.json();
        setRates(data);
        setError(null);
      } catch (err) {
        console.warn("Using fallback rates due to API failure");
        // Build mock rate table
        const mockRates: Record<string, Record<string, number>> = {};
        for (const crypto of CRYPTOS) {
          mockRates[crypto.id] = {};
          const usdPrice = FALLBACK_RATES[crypto.id];
          
          for (const fiat of FIATS) {
            // Rough hardcoded multipliers for demo
            let multiplier = 1;
            if (fiat.id === "eur") multiplier = 0.92;
            if (fiat.id === "gbp") multiplier = 0.79;
            if (fiat.id === "inr") multiplier = 83.5;
            if (fiat.id === "jpy") multiplier = 155;
            
            mockRates[crypto.id][fiat.id] = usdPrice * multiplier;
          }
        }
        setRates(mockRates);
        setError("Live API unavailable. Using approximate fallback rates.");
      }
      setIsLoading(false);
    };

    fetchRates();
  }, []);

  // Calculate conversion
  useEffect(() => {
    if (isLoading || Object.keys(rates).length === 0) return;

    let result = 0;

    // Check direction: Crypto -> Fiat
    if (CRYPTOS.find(c => c.id === fromCurrency) && FIATS.find(f => f.id === toCurrency)) {
      const rate = rates[fromCurrency]?.[toCurrency];
      if (rate) result = amount * rate;
    }
    // Check direction: Fiat -> Crypto
    else if (FIATS.find(f => f.id === fromCurrency) && CRYPTOS.find(c => c.id === toCurrency)) {
      const rate = rates[toCurrency]?.[fromCurrency]; // e.g. BTC in USD
      if (rate) result = amount / rate;
    }
    // Check direction: Crypto -> Crypto
    else if (CRYPTOS.find(c => c.id === fromCurrency) && CRYPTOS.find(c => c.id === toCurrency)) {
      const rateFromUsd = rates[fromCurrency]?.["usd"] || FALLBACK_RATES[fromCurrency];
      const rateToUsd = rates[toCurrency]?.["usd"] || FALLBACK_RATES[toCurrency];
      result = (amount * rateFromUsd) / rateToUsd;
    }
    // Fiat -> Fiat is not supported in this simple demo, but could be.

    setConvertedAmount(result);
  }, [amount, fromCurrency, toCurrency, rates, isLoading]);

  const swapCurrencies = () => {
    setFromCurrency(toCurrency);
    setToCurrency(fromCurrency);
  };

  const getSymbol = (id: string) => {
    const c = CRYPTOS.find(c => c.id === id);
    if (c) return c.symbol;
    const f = FIATS.find(f => f.id === id);
    if (f) return f.symbol;
    return "";
  };
  
  const getName = (id: string) => {
    const c = CRYPTOS.find(c => c.id === id);
    if (c) return c.name;
    const f = FIATS.find(f => f.id === id);
    if (f) return f.name;
    return "";
  };

  const formatOutput = (val: number) => {
    // If very small (like buying BTC with $1), show more decimals
    if (val > 0 && val < 0.01) return val.toFixed(6);
    if (val > 0 && val < 1) return val.toFixed(4);
    
    // Otherwise standard formatting
    return new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(val);
  };

  const allCurrencies = [
    { label: "Cryptocurrencies", options: CRYPTOS },
    { label: "Fiat Currencies", options: FIATS }
  ];

  return (
    <ToolLayout
      title="Cryptocurrency Converter"
      description="Convert between various cryptocurrencies (Bitcoin, Ethereum, etc.) and fiat currencies instantly using live market rates."
      slug="crypto-converter"
      howToUse={[
        "Enter the amount you wish to convert.",
        "Select the source currency (e.g. Bitcoin).",
        "Select the target currency (e.g. US Dollar).",
        "The calculator automatically fetches the live exchange rate and displays the result."
      ]}
      features={[
        "Live market exchange rates (powered by CoinGecko)",
        "Supports top 10 cryptocurrencies and major fiat currencies",
        "Bi-directional conversion (Crypto to Fiat, Fiat to Crypto, Crypto to Crypto)",
        "Instant responsive calculation"
      ]}
      faqs={[
        {
          question: "How often are the rates updated?",
          answer: "The rates are fetched in real-time when you load the page. If the API rate limit is reached, it will fall back to approximate static rates."
        },
        {
          question: "Can I convert between two different cryptocurrencies?",
          answer: "Yes! You can convert Bitcoin directly to Ethereum, Solana, or any other supported crypto in the list."
        }
      ]}
    >
      <div className="mx-auto max-w-3xl space-y-8">
        
        {error && (
          <div className="rounded-xl bg-warning/10 p-4 text-sm text-warning border border-warning/20 flex items-start gap-3">
            <svg className="h-5 w-5 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <span>{error}</span>
          </div>
        )}

        <div className="rounded-3xl border border-border bg-surface p-6 sm:p-10 shadow-sm relative overflow-hidden">
          {isLoading && (
            <div className="absolute inset-0 bg-background/50 backdrop-blur-[1px] flex items-center justify-center z-10">
              <div className="flex flex-col items-center gap-2">
                <svg className="h-8 w-8 animate-spin text-primary" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span className="text-sm font-medium text-muted-foreground">Fetching live rates...</span>
              </div>
            </div>
          )}

          <div className="flex flex-col gap-6">
            
            {/* Amount */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Amount</label>
              <input
                type="number"
                min="0"
                step="any"
                value={amount}
                onChange={(e) => setAmount(parseFloat(e.target.value) || 0)}
                className="w-full text-3xl font-bold bg-transparent border-b-2 border-border focus:border-primary outline-none py-2 transition-colors"
              />
            </div>

            {/* Currency Selectors */}
            <div className="flex flex-col md:flex-row items-center gap-4">
              
              <div className="w-full">
                <label className="block text-sm text-muted-foreground mb-1">From</label>
                <div className="relative">
                  <select
                    value={fromCurrency}
                    onChange={(e) => setFromCurrency(e.target.value)}
                    className="w-full appearance-none rounded-xl border border-border bg-background px-4 py-3 font-semibold text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  >
                    {allCurrencies.map((group, i) => (
                      <optgroup key={i} label={group.label}>
                        {group.options.map((opt) => (
                          <option key={opt.id} value={opt.id}>
                            {opt.name} ({opt.symbol})
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-muted-foreground">
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                  </div>
                </div>
              </div>

              <button
                onClick={swapCurrencies}
                className="p-3 mt-5 rounded-full bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground transition-colors shrink-0"
                title="Swap Currencies"
              >
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" /></svg>
              </button>

              <div className="w-full">
                <label className="block text-sm text-muted-foreground mb-1">To</label>
                <div className="relative">
                  <select
                    value={toCurrency}
                    onChange={(e) => setToCurrency(e.target.value)}
                    className="w-full appearance-none rounded-xl border border-border bg-background px-4 py-3 font-semibold text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  >
                    {allCurrencies.map((group, i) => (
                      <optgroup key={i} label={group.label}>
                        {group.options.map((opt) => (
                          <option key={opt.id} value={opt.id}>
                            {opt.name} ({opt.symbol})
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-muted-foreground">
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                  </div>
                </div>
              </div>

            </div>

            {/* Result */}
            <div className="mt-6 p-6 rounded-2xl bg-muted/30 border border-border text-center">
              <div className="text-sm text-muted-foreground mb-2">
                {amount} {getName(fromCurrency)} equals
              </div>
              <div className="text-4xl sm:text-5xl font-bold text-foreground break-all">
                {formatOutput(convertedAmount)} <span className="text-2xl text-muted-foreground">{getSymbol(toCurrency)}</span>
              </div>
              <div className="text-xs text-muted-foreground mt-4">
                1 {getSymbol(fromCurrency)} = {formatOutput(convertedAmount / amount || 0)} {getSymbol(toCurrency)}
              </div>
            </div>

          </div>
        </div>

      </div>
    </ToolLayout>
  );
}
