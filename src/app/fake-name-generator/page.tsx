"use client";

import { useState, useEffect } from "react";
import ToolLayout from "@/components/ToolLayout";

// Huge localized database for 100% offline generation
const firstNamesMale = ["James", "John", "Robert", "Michael", "William", "David", "Richard", "Joseph", "Thomas", "Charles", "Christopher", "Daniel", "Matthew", "Anthony", "Mark", "Donald", "Steven", "Paul", "Andrew", "Joshua", "Kenneth", "Kevin", "Brian", "George", "Edward", "Ronald", "Timothy", "Jason", "Jeffrey", "Ryan", "Jacob", "Gary", "Nicholas", "Eric", "Jonathan", "Stephen", "Larry", "Justin", "Scott", "Brandon", "Benjamin", "Samuel", "Gregory", "Frank", "Alexander", "Raymond", "Patrick", "Jack", "Dennis", "Jerry"];
const firstNamesFemale = ["Mary", "Patricia", "Jennifer", "Linda", "Elizabeth", "Barbara", "Susan", "Jessica", "Sarah", "Karen", "Nancy", "Lisa", "Betty", "Margaret", "Sandra", "Ashley", "Kimberly", "Emily", "Donna", "Michelle", "Dorothy", "Carol", "Amanda", "Melissa", "Deborah", "Stephanie", "Rebecca", "Sharon", "Laura", "Cynthia", "Kathleen", "Amy", "Shirley", "Angela", "Helen", "Anna", "Brenda", "Pamela", "Nicole", "Emma", "Samantha", "Katherine", "Christine", "Debra", "Rachel", "Catherine", "Carolyn", "Janet", "Ruth", "Maria"];
const lastNames = ["Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis", "Rodriguez", "Martinez", "Hernandez", "Lopez", "Gonzalez", "Wilson", "Anderson", "Thomas", "Taylor", "Moore", "Jackson", "Martin", "Lee", "Perez", "Thompson", "White", "Harris", "Sanchez", "Clark", "Ramirez", "Lewis", "Robinson", "Walker", "Young", "Allen", "King", "Wright", "Scott", "Torres", "Nguyen", "Hill", "Flores", "Green", "Adams", "Nelson", "Baker", "Hall", "Rivera", "Campbell", "Mitchell", "Carter", "Roberts"];
const professions = ["Software Engineer", "Graphic Designer", "Marketing Manager", "Registered Nurse", "High School Teacher", "Accountant", "Sales Representative", "Data Analyst", "Project Manager", "Chef", "Electrician", "Architect", "Pharmacist", "Dentist", "Real Estate Agent", "Writer", "Police Officer", "Firefighter", "Photographer", "Librarian", "Barista", "Mechanic", "Plumber", "Veterinarian", "Physical Therapist", "Social Worker", "Financial Advisor", "Interior Designer", "Event Planner", "Translator"];
const cities = ["New York, NY", "Los Angeles, CA", "Chicago, IL", "Houston, TX", "Phoenix, AZ", "Philadelphia, PA", "San Antonio, TX", "San Diego, CA", "Dallas, TX", "San Jose, CA", "Austin, TX", "Jacksonville, FL", "Fort Worth, TX", "Columbus, OH", "San Francisco, CA", "Charlotte, NC", "Indianapolis, IN", "Seattle, WA", "Denver, CO", "Washington, DC"];
const streetNames = ["Main St", "Oak St", "Pine St", "Maple Ave", "Cedar Ln", "Elm St", "Washington Blvd", "Lake Rd", "Hillcrest Dr", "Sunset Blvd"];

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
}

export default function FakeNameGeneratorPage() {
  const [identity, setIdentity] = useState<Identity | null>(null);

  const generateIdentity = () => {
    const isMale = Math.random() > 0.5;
    const gender = isMale ? "Male" : "Female";
    
    const firstName = isMale 
      ? firstNamesMale[Math.floor(Math.random() * firstNamesMale.length)]
      : firstNamesFemale[Math.floor(Math.random() * firstNamesFemale.length)];
      
    const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
    const age = Math.floor(Math.random() * (65 - 18 + 1)) + 18; // 18 to 65
    const profession = professions[Math.floor(Math.random() * professions.length)];
    const location = cities[Math.floor(Math.random() * cities.length)];
    
    const addressNum = Math.floor(Math.random() * 9999) + 1;
    const street = streetNames[Math.floor(Math.random() * streetNames.length)];
    const address = `${addressNum} ${street}`;
    
    const phoneArea = Math.floor(Math.random() * (999 - 200 + 1)) + 200;
    const phoneMid = Math.floor(Math.random() * 900) + 100;
    const phoneLast = Math.floor(Math.random() * 9000) + 1000;
    const phone = `(${phoneArea}) ${phoneMid}-${phoneLast}`;
    
    const year = new Date().getFullYear() - age;
    const month = Math.floor(Math.random() * 12) + 1;
    const day = Math.floor(Math.random() * 28) + 1;
    const birthdate = `${month.toString().padStart(2, '0')}/${day.toString().padStart(2, '0')}/${year}`;
    
    const emailDomains = ["gmail.com", "yahoo.com", "outlook.com", "example.com"];
    const domain = emailDomains[Math.floor(Math.random() * emailDomains.length)];
    const email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}${Math.floor(Math.random() * 99)}@${domain}`;

    setIdentity({
      gender,
      firstName,
      lastName,
      age,
      profession,
      location,
      address,
      phone,
      email,
      birthdate
    });
  };

  // Generate one on load
  useEffect(() => {
    generateIdentity();
  }, []);

  return (
    <ToolLayout
      title="Fake Name Generator"
      description="Need a placeholder name for a project, a character for a story, or a fake identity for privacy? Instantly generate completely random, realistic profiles."
      slug="fake-name-generator"
      howToUse={[
        "Step 1: Click the 'Generate New Identity' button.",
        "Step 2: The tool instantly creates a completely random, realistic person.",
        "Step 3: View the generated 'ID Card' containing their name, age, and profession.",
        "Step 4: Use the data for your testing environments, writing projects, or privacy needs.",
        "Step 5: Generate as many unlimited profiles as you want!"
      ]}
      features={[
        "100% Client-Side: Generated instantly in your browser with zero latency",
        "Creates highly realistic names, phone numbers, and addresses",
        "Includes fake professions, ages, and perfectly calculated birthdates",
        "Generates matching email addresses based on the fake name",
        "Beautiful ID Card layout for easy reading"
      ]}
      faqs={[
        {
          question: "Are these real people?",
          answer: "No. The identities generated by this tool are completely fake. The tool algorithmically combines random first names, last names, and street names to create a pseudo-random profile. Any resemblance to a real person is purely coincidental.",
        },
        {
          question: "What can I use a Fake Name Generator for?",
          answer: "Developers use fake data to populate testing databases (dummy data). Authors and writers use it to quickly come up with character names. People also use it to protect their real identity when signing up for untrusted websites.",
        },
        {
          question: "Is there a limit to how many I can generate?",
          answer: "No limit at all! Because the database is loaded directly into your browser, you can click generate as fast as you want forever.",
        },
      ]}
    >
      <div className="flex flex-col gap-10 max-w-3xl mx-auto w-full items-center">
        
        {/* ID Card UI */}
        <div className="w-full max-w-xl bg-surface border border-border shadow-lg rounded-3xl overflow-hidden animate-in zoom-in duration-300">
          
          {/* Card Header */}
          <div className="h-24 bg-primary relative overflow-hidden flex items-center px-8">
            <div className="absolute -right-10 -top-10 w-40 h-40 bg-white/10 rounded-full blur-2xl"></div>
            <div className="absolute -left-10 -bottom-10 w-32 h-32 bg-black/10 rounded-full blur-xl"></div>
            <h3 className="text-primary-foreground font-black tracking-widest uppercase text-xl relative z-10 opacity-90 flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M7 7h10"/><path d="M7 12h10"/><path d="M7 17h6"/></svg>
              Identity Card
            </h3>
          </div>

          {/* Card Body */}
          {identity ? (
            <div className="p-8 sm:p-10 flex flex-col sm:flex-row gap-8 relative">
              
              {/* Photo Avatar Placeholder */}
              <div className="flex-shrink-0 flex justify-center">
                <div className="w-32 h-32 sm:w-40 sm:h-40 rounded-2xl bg-muted border-4 border-surface shadow-md -mt-16 sm:-mt-20 relative z-10 flex items-center justify-center overflow-hidden group">
                  <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="text-muted-foreground/50"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
                  <div className="absolute bottom-2 left-0 right-0 text-center">
                    <span className="text-[10px] font-bold text-white/70 uppercase tracking-widest">{identity.gender}</span>
                  </div>
                </div>
              </div>

              {/* Data Grid */}
              <div className="flex flex-col gap-6 w-full">
                
                <div className="flex flex-col">
                  <h2 className="text-3xl font-black text-foreground uppercase tracking-tight">
                    {identity.firstName} <span className="text-primary">{identity.lastName}</span>
                  </h2>
                  <p className="text-muted-foreground font-bold">{identity.profession}</p>
                </div>

                <div className="grid grid-cols-2 gap-y-4 gap-x-4 text-sm">
                  <div className="flex flex-col">
                    <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Age</span>
                    <span className="font-mono font-bold text-foreground">{identity.age} ({identity.birthdate})</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Gender</span>
                    <span className="font-mono font-bold text-foreground">{identity.gender}</span>
                  </div>
                  <div className="flex flex-col col-span-2">
                    <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Location</span>
                    <span className="font-mono font-bold text-foreground">{identity.address}, {identity.location}</span>
                  </div>
                  <div className="flex flex-col col-span-2">
                    <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Phone</span>
                    <span className="font-mono font-bold text-foreground">{identity.phone}</span>
                  </div>
                  <div className="flex flex-col col-span-2">
                    <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Email</span>
                    <span className="font-mono font-bold text-primary">{identity.email}</span>
                  </div>
                </div>

              </div>

            </div>
          ) : (
            <div className="h-64 flex items-center justify-center">
              <span className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></span>
            </div>
          )}

          {/* Card Footer (Barcode) */}
          <div className="h-12 bg-muted/30 border-t border-border flex items-center justify-center px-8 opacity-50">
            <div className="w-full h-6 font-mono text-[8px] tracking-widest flex items-center justify-between overflow-hidden">
              || | ||| | || | ||| || ||| | || | ||| | || | ||| || ||| | ||
            </div>
          </div>

        </div>

        {/* Button */}
        <button 
          onClick={generateIdentity}
          className="px-10 py-5 bg-primary text-primary-foreground text-xl font-black uppercase tracking-widest rounded-2xl hover:bg-primary-hover hover:-translate-y-1 active:scale-95 transition-all shadow-[0_8px_0_0_rgba(0,0,0,0.2)] hover:shadow-[0_12px_0_0_rgba(0,0,0,0.2)] active:shadow-[0_0px_0_0_rgba(0,0,0,0.2)] active:translate-y-2"
        >
          Generate New Identity
        </button>

      </div>
    </ToolLayout>
  );
}
