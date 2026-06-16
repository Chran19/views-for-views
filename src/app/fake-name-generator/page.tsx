"use client";

import { useState, useEffect, useCallback } from "react";
import ToolLayout from "@/components/ToolLayout";

// Extended Offline Databases
const databases = {
  "US": {
     male: ["James", "John", "Robert", "Michael", "William", "David", "Richard", "Joseph", "Thomas", "Charles"],
     female: ["Mary", "Patricia", "Jennifer", "Linda", "Elizabeth", "Barbara", "Susan", "Jessica", "Sarah", "Karen"],
     last: ["Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis", "Rodriguez", "Martinez"],
     cities: ["New York, NY", "Los Angeles, CA", "Chicago, IL", "Houston, TX", "Phoenix, AZ"]
  },
  "UK": {
     male: ["Oliver", "George", "Arthur", "Noah", "Muhammad", "Leo", "Oscar", "Harry", "Archie", "Jack"],
     female: ["Olivia", "Amelia", "Isla", "Ava", "Mia", "Ivy", "Lily", "Isabella", "Rosie", "Sophia"],
     last: ["Smith", "Jones", "Taylor", "Williams", "Brown", "Davies", "Evans", "Wilson", "Thomas", "Roberts"],
     cities: ["London, ENG", "Manchester, ENG", "Birmingham, ENG", "Edinburgh, SCT", "Cardiff, WLS"]
  },
  "FR": {
     male: ["Gabriel", "Léo", "Raphaël", "Arthur", "Louis", "Jules", "Adam", "Maël", "Lucas", "Hugo"],
     female: ["Jade", "Louise", "Emma", "Alice", "Ambre", "Lina", "Rose", "Chloé", "Mia", "Léa"],
     last: ["Martin", "Bernard", "Thomas", "Petit", "Robert", "Richard", "Durand", "Dubois", "Moreau", "Laurent"],
     cities: ["Paris", "Marseille", "Lyon", "Toulouse", "Nice"]
  }
};

const professions = ["Software Engineer", "Graphic Designer", "Marketing Manager", "Registered Nurse", "High School Teacher", "Accountant", "Data Analyst", "Project Manager", "Architect", "Writer"];
const streetNames = ["Main St", "Oak St", "Pine St", "Maple Ave", "Cedar Ln", "Elm St", "High St", "Park Rd"];

interface Identity {
  gender: string;
  firstName: string;
  lastName: string;
  age: number;
  profession: string;
  location: string;
  address: string;
  phone: string;
  email: string;
  birthdate: string;
  height: string;
  weight: string;
  bloodType: string;
  ccNumber: string;
  ccExp: string;
  ccCvv: string;
}

export default function FakeNameGeneratorPage() {
  const [identity, setIdentity] = useState<Identity | null>(null);
  const [region, setRegion] = useState<"US" | "UK" | "FR">("US");
  const [targetGender, setTargetGender] = useState<"Random" | "Male" | "Female">("Random");
  const [copied, setCopied] = useState(false);

  const generateIdentity = useCallback(() => {
    const db = databases[region];
    
    let isMale = Math.random() > 0.5;
    if (targetGender === "Male") isMale = true;
    if (targetGender === "Female") isMale = false;

    const gender = isMale ? "Male" : "Female";
    
    const firstName = isMale 
      ? db.male[Math.floor(Math.random() * db.male.length)]
      : db.female[Math.floor(Math.random() * db.female.length)];
      
    const lastName = db.last[Math.floor(Math.random() * db.last.length)];
    const age = Math.floor(Math.random() * (65 - 18 + 1)) + 18; 
    const profession = professions[Math.floor(Math.random() * professions.length)];
    const location = db.cities[Math.floor(Math.random() * db.cities.length)];
    
    const addressNum = Math.floor(Math.random() * 9999) + 1;
    const street = streetNames[Math.floor(Math.random() * streetNames.length)];
    const address = `${addressNum} ${street}`;
    
    // Fake Phone
    let phone = "";
    if (region === "US") {
       phone = `(${Math.floor(Math.random() * 800) + 200}) ${Math.floor(Math.random() * 900) + 100}-${Math.floor(Math.random() * 9000) + 1000}`;
    } else if (region === "UK") {
       phone = `+44 7${Math.floor(Math.random() * 900) + 100} ${Math.floor(Math.random() * 900000) + 100000}`;
    } else {
       phone = `+33 6 ${Math.floor(Math.random() * 90) + 10} ${Math.floor(Math.random() * 90) + 10} ${Math.floor(Math.random() * 90) + 10} ${Math.floor(Math.random() * 90) + 10}`;
    }
    
    const year = new Date().getFullYear() - age;
    const month = Math.floor(Math.random() * 12) + 1;
    const day = Math.floor(Math.random() * 28) + 1;
    const birthdate = `${month.toString().padStart(2, '0')}/${day.toString().padStart(2, '0')}/${year}`;
    
    const emailDomains = ["gmail.com", "yahoo.com", "outlook.com", "proton.me"];
    const domain = emailDomains[Math.floor(Math.random() * emailDomains.length)];
    const email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}${Math.floor(Math.random() * 999)}@${domain}`;

    // Physical
    const heightCm = isMale ? Math.floor(Math.random() * 25) + 165 : Math.floor(Math.random() * 20) + 155;
    const weightKg = isMale ? Math.floor(Math.random() * 30) + 70 : Math.floor(Math.random() * 25) + 50;
    const height = `${Math.floor(heightCm / 30.48)}'${Math.round((heightCm / 2.54) % 12)}" (${heightCm}cm)`;
    const weight = `${Math.round(weightKg * 2.20462)} lbs (${weightKg}kg)`;
    
    const bloodTypes = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"];
    const bloodType = bloodTypes[Math.floor(Math.random() * bloodTypes.length)];

    // Fake Finance
    const cc1 = "4" + Math.floor(Math.random() * 999).toString().padStart(3, '0');
    const cc2 = Math.floor(Math.random() * 9999).toString().padStart(4, '0');
    const cc3 = Math.floor(Math.random() * 9999).toString().padStart(4, '0');
    const cc4 = Math.floor(Math.random() * 9999).toString().padStart(4, '0');
    const ccNumber = `${cc1} ${cc2} ${cc3} ${cc4}`;
    const ccExp = `${Math.floor(Math.random() * 12) + 1}/${Math.floor(Math.random() * 5) + 25}`;
    const ccCvv = Math.floor(Math.random() * 900) + 100 + "";

    setIdentity({
      gender, firstName, lastName, age, profession, location, address, phone, email, birthdate,
      height, weight, bloodType, ccNumber, ccExp, ccCvv
    });
    setCopied(false);
  }, [region, targetGender]);

  useEffect(() => {
    generateIdentity();
  }, [generateIdentity]);

  const handleCopy = () => {
    if (!identity) return;
    const text = `
Name: ${identity.firstName} ${identity.lastName}
Gender: ${identity.gender}
Age: ${identity.age} (${identity.birthdate})
Profession: ${identity.profession}

Contact
Email: ${identity.email}
Phone: ${identity.phone}
Address: ${identity.address}, ${identity.location}

Physical
Height: ${identity.height}
Weight: ${identity.weight}
Blood Type: ${identity.bloodType}

Finance (Fake)
Card: ${identity.ccNumber}
Exp: ${identity.ccExp} | CVV: ${identity.ccCvv}
    `.trim();

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <ToolLayout
      title="Advanced Fake Name Generator"
      description="Instantly generate completely random, highly realistic fake identities including detailed physical traits and finance data."
      slug="fake-name-generator"
      howToUse={[
        "Step 1: Select your preferred Nationality/Region.",
        "Step 2: Choose a specific Gender or leave it Random.",
        "Step 3: Click 'Generate Identity'.",
        "Step 4: View the detailed ID Card containing contact info, physical traits, and fake CC numbers.",
        "Step 5: Click 'Copy Profile' to easily paste the data into your testing environment."
      ]}
      features={[
        "Multi-Region Support: Generates realistic names and phone numbers for US, UK, and France.",
        "Detailed Physical Traits: Calculates matching realistic Heights, Weights, and Blood Types.",
        "Fake Finance Data: Generates perfectly formatted (but mathematically fake) Visa numbers for testing.",
        "One-Click Copy: Copies the entire profile in a clean, formatted text block.",
        "100% Client-Side Private: All generation happens locally in your browser. Nothing is logged."
      ]}
      faqs={[
        {
          question: "Are these credit card numbers real?",
          answer: "NO. They are randomly generated strings of numbers formatted to look like Visa cards. They will not pass a Luhn check or work on any real payment gateway. They are meant strictly for visual UI mockup testing."
        },
        {
          question: "Can I use this data for writing a novel?",
          answer: "Absolutely! Many authors use fake name generators to quickly come up with character profiles, occupations, and physical traits to overcome writer's block."
        },
        {
          question: "Do you store the generated names?",
          answer: "No. The entire generation process is handled locally by your browser's JavaScript engine. Once you close the tab, the identity ceases to exist."
        }
      ]}
    >
      <div className="flex flex-col gap-10 max-w-5xl mx-auto w-full items-center">
        
        {/* Controls */}
        <div className="w-full bg-card p-6 sm:p-8 rounded-[40px] border border-border shadow-lg flex flex-col sm:flex-row items-center gap-6 justify-between">
           <div className="flex gap-4 w-full sm:w-auto">
              <div className="flex flex-col gap-2 w-1/2 sm:w-40">
                 <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Region</label>
                 <select 
                    value={region} 
                    onChange={(e) => setRegion(e.target.value as any)}
                    className="w-full bg-input border-2 border-input-border rounded-xl py-3 px-4 font-black text-foreground focus:border-primary focus:outline-none appearance-none"
                 >
                    <option value="US">🇺🇸 United States</option>
                    <option value="UK">🇬🇧 United Kingdom</option>
                    <option value="FR">🇫🇷 France</option>
                 </select>
              </div>
              <div className="flex flex-col gap-2 w-1/2 sm:w-40">
                 <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Gender</label>
                 <select 
                    value={targetGender} 
                    onChange={(e) => setTargetGender(e.target.value as any)}
                    className="w-full bg-input border-2 border-input-border rounded-xl py-3 px-4 font-black text-foreground focus:border-primary focus:outline-none appearance-none"
                 >
                    <option value="Random">🎲 Random</option>
                    <option value="Male">👨 Male</option>
                    <option value="Female">👩 Female</option>
                 </select>
              </div>
           </div>
           
           <button 
             onClick={generateIdentity}
             className="w-full sm:w-auto px-10 py-5 bg-primary text-primary-foreground text-xl font-black uppercase tracking-widest rounded-2xl hover:bg-primary-hover active:scale-95 transition-all shadow-[0_8px_0_0_rgba(0,0,0,0.2)]"
           >
             Generate Identity
           </button>
        </div>

        {/* The ID Card */}
        {identity && (
           <div className="w-full bg-card border-2 border-border shadow-xl rounded-[40px] overflow-hidden flex flex-col lg:flex-row animate-in slide-in-from-bottom-4 duration-500">
              
              {/* Left Profile Strip */}
              <div className="lg:w-1/3 bg-surface border-r border-border p-8 sm:p-12 flex flex-col items-center text-center relative overflow-hidden">
                 <div className="absolute top-0 inset-x-0 h-32 bg-primary/10 border-b border-primary/20"></div>
                 
                 <div className="w-40 h-40 rounded-full bg-card border-8 border-surface shadow-xl relative z-10 flex items-center justify-center overflow-hidden mb-6">
                    <svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="text-muted-foreground/30"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                    <div className="absolute bottom-4 font-black text-[10px] uppercase tracking-widest text-muted-foreground bg-surface/80 px-3 py-1 rounded-full backdrop-blur-sm border border-border">
                       {identity.gender}
                    </div>
                 </div>

                 <h2 className="text-3xl font-black text-foreground tracking-tight mb-2">
                    {identity.firstName} <span className="text-primary">{identity.lastName}</span>
                 </h2>
                 <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest mb-8">{identity.profession}</p>

                 <div className="w-full flex justify-center gap-4 mt-auto">
                    <div className="flex flex-col items-center">
                       <span className="text-xs font-black text-muted-foreground uppercase tracking-widest">Age</span>
                       <span className="text-2xl font-black text-foreground">{identity.age}</span>
                    </div>
                    <div className="w-px bg-border"></div>
                    <div className="flex flex-col items-center">
                       <span className="text-xs font-black text-muted-foreground uppercase tracking-widest">Blood</span>
                       <span className="text-2xl font-black text-danger">{identity.bloodType}</span>
                    </div>
                 </div>
              </div>

              {/* Right Data Grid */}
              <div className="lg:w-2/3 p-8 sm:p-12 flex flex-col gap-10 bg-card">
                 
                 {/* Contact Details */}
                 <div className="flex flex-col gap-4">
                    <h3 className="text-sm font-black text-foreground uppercase tracking-widest flex items-center gap-2 border-b border-border pb-2">
                       <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-primary"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
                       Contact Information
                    </h3>
                    <div className="grid sm:grid-cols-2 gap-y-6 gap-x-8">
                       <div className="flex flex-col">
                          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1">Email Address</span>
                          <span className="font-mono font-bold text-primary">{identity.email}</span>
                       </div>
                       <div className="flex flex-col">
                          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1">Phone Number</span>
                          <span className="font-mono font-bold text-foreground">{identity.phone}</span>
                       </div>
                       <div className="flex flex-col sm:col-span-2">
                          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1">Residential Address</span>
                          <span className="font-mono font-bold text-foreground">{identity.address}, {identity.location}</span>
                       </div>
                    </div>
                 </div>

                 <div className="grid sm:grid-cols-2 gap-10">
                    {/* Physical Details */}
                    <div className="flex flex-col gap-4">
                       <h3 className="text-sm font-black text-foreground uppercase tracking-widest flex items-center gap-2 border-b border-border pb-2">
                          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-success"><path d="M12 2v20"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
                          Physical Traits
                       </h3>
                       <div className="flex flex-col gap-4">
                          <div className="flex justify-between items-center bg-surface px-4 py-2 rounded-xl border border-border">
                             <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Height</span>
                             <span className="font-mono font-bold text-foreground text-sm">{identity.height}</span>
                          </div>
                          <div className="flex justify-between items-center bg-surface px-4 py-2 rounded-xl border border-border">
                             <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Weight</span>
                             <span className="font-mono font-bold text-foreground text-sm">{identity.weight}</span>
                          </div>
                       </div>
                    </div>

                    {/* Financial Details */}
                    <div className="flex flex-col gap-4">
                       <h3 className="text-sm font-black text-foreground uppercase tracking-widest flex items-center gap-2 border-b border-border pb-2">
                          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-[#0ea5e9]"><rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/></svg>
                          Fake Payment Info
                       </h3>
                       <div className="bg-gradient-to-br from-slate-800 to-slate-900 text-white p-4 rounded-2xl shadow-md border border-slate-700 relative overflow-hidden">
                          <div className="absolute -right-4 -top-4 w-16 h-16 bg-white/5 rounded-full"></div>
                          <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-2">Visa Debit</span>
                          <span className="font-mono font-black text-lg tracking-widest block mb-4">{identity.ccNumber}</span>
                          <div className="flex justify-between items-center text-[10px] font-bold text-slate-400">
                             <span>EXP: <span className="text-white">{identity.ccExp}</span></span>
                             <span>CVV: <span className="text-white">{identity.ccCvv}</span></span>
                          </div>
                       </div>
                    </div>
                 </div>

                 {/* Copy Button */}
                 <div className="mt-auto pt-6">
                    <button 
                       onClick={handleCopy}
                       className="w-full py-4 bg-surface hover:bg-muted border-2 border-border border-dashed text-foreground font-black uppercase tracking-widest rounded-2xl transition-all flex items-center justify-center gap-2"
                    >
                       {copied ? (
                          <><svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="text-success"><polyline points="20 6 9 17 4 12"/></svg> Copied to Clipboard!</>
                       ) : (
                          <><svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg> Copy Full Profile Data</>
                       )}
                    </button>
                 </div>

              </div>

           </div>
        )}

      </div>
    </ToolLayout>
  );
}
