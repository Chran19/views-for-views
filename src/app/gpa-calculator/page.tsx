"use client";

import { useState, useEffect, useMemo } from "react";
import ToolLayout from "@/components/ToolLayout";

interface Course {
  id: string;
  name: string;
  grade: string;
  credits: string;
}

const GRADE_SCALE_4: Record<string, number> = {
  "A+": 4.0, "A": 4.0, "A-": 3.7,
  "B+": 3.3, "B": 3.0, "B-": 2.7,
  "C+": 2.3, "C": 2.0, "C-": 1.7,
  "D+": 1.3, "D": 1.0, "D-": 0.7,
  "F": 0.0
};

const GRADE_SCALE_5: Record<string, number> = {
  "A+": 5.0, "A": 5.0, "A-": 4.7,
  "B+": 4.3, "B": 4.0, "B-": 3.7,
  "C+": 3.3, "C": 3.0, "C-": 2.7,
  "D+": 2.3, "D": 2.0, "D-": 1.7,
  "F": 0.0
};

export default function GpaCalculatorPage() {
  const [scale, setScale] = useState<"4.0" | "5.0">("4.0");
  const [courses, setCourses] = useState<Course[]>([
    { id: "1", name: "Mathematics", grade: "A", credits: "3" },
    { id: "2", name: "Computer Science", grade: "A-", credits: "4" },
    { id: "3", name: "Physics", grade: "B+", credits: "3" },
    { id: "4", name: "English Literature", grade: "A", credits: "3" },
  ]);
  
  // Prior CGPA State
  const [usePrior, setUsePrior] = useState(false);
  const [priorGpa, setPriorGpa] = useState("3.50");
  const [priorCredits, setPriorCredits] = useState("30");

  const gradeMap = scale === "4.0" ? GRADE_SCALE_4 : GRADE_SCALE_5;
  const maxGpa = scale === "4.0" ? 4.0 : 5.0;

  const results = useMemo(() => {
    let qualityPoints = 0;
    let creditsSum = 0;

    // Semester Calc
    courses.forEach((c) => {
      const credits = parseFloat(c.credits) || 0;
      const point = gradeMap[c.grade];
      if (credits > 0 && point !== undefined) {
        qualityPoints += credits * point;
        creditsSum += credits;
      }
    });

    const semesterGpa = creditsSum > 0 ? qualityPoints / creditsSum : 0;

    // Cumulative Calc
    let cgpa = semesterGpa;
    let totalCgpaCredits = creditsSum;

    if (usePrior) {
       const pGpa = parseFloat(priorGpa) || 0;
       const pCreds = parseFloat(priorCredits) || 0;
       
       if (pCreds > 0) {
          const priorPoints = pGpa * pCreds;
          totalCgpaCredits = pCreds + creditsSum;
          cgpa = (priorPoints + qualityPoints) / totalCgpaCredits;
       }
    }

    // Academic Standing Logic (based on 4.0 scale roughly)
    const normalizedGpa = scale === "5.0" ? cgpa - 1.0 : cgpa;
    let standing = "Good Standing";
    let standingColor = "text-success";
    if (normalizedGpa >= 3.8) { standing = "Highest Honors (Summa Cum Laude)"; standingColor = "text-[#ffd700]"; }
    else if (normalizedGpa >= 3.6) { standing = "High Honors (Magna Cum Laude)"; standingColor = "text-success"; }
    else if (normalizedGpa >= 3.5) { standing = "Dean's List"; standingColor = "text-primary"; }
    else if (normalizedGpa < 2.0) { standing = "Academic Probation"; standingColor = "text-danger"; }

    return {
       semesterGpa: semesterGpa.toFixed(2),
       semesterCredits: creditsSum,
       cgpa: cgpa.toFixed(2),
       cgpaCredits: totalCgpaCredits,
       standing,
       standingColor,
       percentage: (cgpa / maxGpa) * 100
    };
  }, [courses, gradeMap, maxGpa, usePrior, priorGpa, priorCredits, scale]);

  const addCourse = () => {
    setCourses([...courses, { id: Math.random().toString(), name: "", grade: "A", credits: "3" }]);
  };

  const removeCourse = (id: string) => {
    setCourses(courses.filter((c) => c.id !== id));
  };

  const updateCourse = (id: string, field: keyof Course, value: string) => {
    setCourses(courses.map((c) => (c.id === id ? { ...c, [field]: value } : c)));
  };

  const clearAll = () => {
    setCourses([{ id: "1", name: "", grade: "A", credits: "3" }]);
    setUsePrior(false);
  };

  return (
    <ToolLayout
      title="Advanced GPA & CGPA Calculator"
      description="Easily calculate your semester GPA and cumulative CGPA. Features real-time Academic Standing analysis, 5.0 scale support, and prior credit compounding."
      slug="gpa-calculator"
      howToUse={[
        "Step 1: Select your grading scale (Standard 4.0 or Weighted 5.0).",
        "Step 2: Enter the name of your class, the credits (weight), and select the letter grade.",
        "Step 3: Click 'Add Course' if you need to input more classes.",
        "Step 4: (Optional) Toggle 'Add Prior CGPA' to combine your historical grades with your current semester.",
        "Step 5: View the interactive dashboard at the top to see your GPA and Academic Standing."
      ]}
      features={[
        "Cumulative CGPA Support: Combine your current semester with your historical credits to get your true overall GPA.",
        "Academic Standing Analysis: Automatically tells you if you qualify for Dean's List or Cum Laude Honors.",
        "Scale Selection: Supports both Standard Unweighted (4.0) and Weighted (5.0) grading systems.",
        "Real-Time Ring Chart: Visualizes your GPA progression instantly as you type.",
        "Instant & Private: All calculations happen securely inside your browser instantly."
      ]}
      faqs={[
        {
          question: "How is GPA calculated?",
          answer: "GPA (Grade Point Average) is calculated by multiplying the grade value of a class by the number of credits for that class. This gives you 'quality points'. You then add up all the quality points and divide by the total number of credits."
        },
        {
          question: "What is the standard 4.0 scale?",
          answer: "In the US, an 'A' is worth 4.0 points, a 'B' is 3.0, a 'C' is 2.0, a 'D' is 1.0, and an 'F' is 0.0. Pluses add 0.3 to the base score, while minuses subtract 0.3. Our calculator handles all this math for you automatically."
        },
        {
          question: "What is the difference between GPA and CGPA?",
          answer: "GPA usually refers to your grade point average for a single semester or term. CGPA stands for Cumulative Grade Point Average, which is the average of all your grades across your entire academic program."
        }
      ]}
    >
      <div className="flex flex-col gap-8 max-w-5xl mx-auto w-full">
        
        {/* Results Dashboard */}
        <div className="relative overflow-hidden rounded-3xl border border-border bg-card p-6 md:p-10 shadow-lg flex flex-col md:flex-row gap-8 items-center md:items-start justify-between">
           <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 rounded-full blur-[100px] pointer-events-none"></div>

           <div className="flex flex-col gap-6 z-10 w-full">
              <div className="flex items-center gap-3">
                 <h2 className="text-xl font-black text-foreground">Academic Standing</h2>
                 <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-surface border border-border shadow-sm ${results.standingColor}`}>
                    {results.standing}
                 </span>
              </div>

              <div className="grid grid-cols-2 gap-4">
                 <div className="flex flex-col gap-1 p-5 rounded-2xl bg-surface border border-border shadow-sm">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Semester GPA</span>
                    <span className="text-4xl font-black text-foreground">{results.semesterGpa}</span>
                    <span className="text-xs text-muted-foreground mt-1">Based on {results.semesterCredits} Credits</span>
                 </div>
                 <div className="flex flex-col gap-1 p-5 rounded-2xl bg-primary text-primary-foreground shadow-md">
                    <span className="text-[10px] font-bold uppercase tracking-widest opacity-80">Cumulative CGPA</span>
                    <span className="text-4xl font-black">{results.cgpa}</span>
                    <span className="text-xs opacity-80 mt-1">Based on {results.cgpaCredits} Credits</span>
                 </div>
              </div>
           </div>

           {/* Circular Progress */}
           <div className="relative w-48 h-48 flex-shrink-0 flex items-center justify-center z-10">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                 <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="10" className="text-surface border-border" />
                 <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="10" strokeDasharray="283" strokeDashoffset={283 - (283 * results.percentage) / 100} strokeLinecap="round" className="text-primary transition-all duration-1000 ease-out" />
              </svg>
              <div className="absolute flex flex-col items-center justify-center">
                 <span className="text-4xl font-black text-foreground">{results.cgpa}</span>
                 <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Out of {maxGpa.toFixed(1)}</span>
              </div>
           </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-8 items-start">
           
           {/* Main Course Table */}
           <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-6 shadow-sm flex-[2] w-full">
             <div className="flex justify-between items-center pb-4 border-b border-border">
                <h2 className="text-lg font-black text-foreground flex items-center gap-2">
                   <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg>
                   Semester Courses
                </h2>
                <div className="flex items-center gap-2">
                   <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Scale:</label>
                   <select value={scale} onChange={(e) => setScale(e.target.value as any)} className="bg-input border border-input-border text-xs font-bold rounded-md px-2 py-1 focus:outline-none focus:border-primary cursor-pointer">
                      <option value="4.0">4.0 Standard</option>
                      <option value="5.0">5.0 Weighted</option>
                   </select>
                </div>
             </div>

             <div className="hidden sm:grid grid-cols-12 gap-4 text-[10px] font-bold uppercase tracking-wider text-muted-foreground px-2">
               <div className="col-span-5">Course Name</div>
               <div className="col-span-3">Credits</div>
               <div className="col-span-3">Grade</div>
               <div className="col-span-1"></div>
             </div>

             <div className="flex flex-col gap-3">
               {courses.map((course, index) => (
                 <div key={course.id} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end sm:items-center p-4 sm:p-2 rounded-xl border border-border sm:border-transparent bg-surface sm:bg-transparent">
                   <div className="sm:col-span-5 flex flex-col gap-1 w-full">
                     <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground sm:hidden">Course Name</label>
                     <input
                       type="text"
                       value={course.name}
                       onChange={(e) => updateCourse(course.id, "name", e.target.value)}
                       placeholder={`Course ${index + 1}`}
                       className="w-full rounded-lg border border-input-border bg-input px-4 py-3 sm:py-2.5 text-sm font-bold text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary/50 transition-colors"
                     />
                   </div>
                   
                   <div className="sm:col-span-3 flex flex-col gap-1 w-full">
                     <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground sm:hidden">Credits</label>
                     <input
                       type="number"
                       min="0"
                       step="0.5"
                       value={course.credits}
                       onChange={(e) => updateCourse(course.id, "credits", e.target.value)}
                       className="w-full rounded-lg border border-input-border bg-input px-4 py-3 sm:py-2.5 text-sm font-bold text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary/50 transition-colors"
                     />
                   </div>

                   <div className="sm:col-span-3 flex flex-col gap-1 w-full">
                     <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground sm:hidden">Grade</label>
                     <select
                       value={course.grade}
                       onChange={(e) => updateCourse(course.id, "grade", e.target.value)}
                       className="w-full rounded-lg border border-input-border bg-input px-4 py-3 sm:py-2.5 text-sm font-bold text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary/50 transition-colors cursor-pointer appearance-none"
                     >
                       {Object.keys(gradeMap).map(grade => (
                         <option key={grade} value={grade}>{grade} ({gradeMap[grade].toFixed(1)})</option>
                       ))}
                     </select>
                   </div>

                   <div className="sm:col-span-1 flex justify-end sm:justify-center w-full sm:w-auto mt-2 sm:mt-0">
                     <button
                       onClick={() => removeCourse(course.id)}
                       disabled={courses.length === 1}
                       className="p-2 sm:p-1.5 text-muted-foreground hover:text-danger hover:bg-danger/10 rounded-lg transition-colors disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-muted-foreground active:scale-90"
                       title="Remove Class"
                     >
                       <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                         <path d="M18 6 6 18"/><path d="m6 6 12 12"/>
                       </svg>
                     </button>
                   </div>
                 </div>
               ))}
             </div>

             <div className="flex flex-col sm:flex-row justify-between items-center gap-4 pt-4 border-t border-border mt-2">
               <button onClick={clearAll} className="text-xs font-bold uppercase tracking-wider text-muted-foreground hover:text-danger transition-colors">
                 Reset All
               </button>
               <button onClick={addCourse} className="w-full sm:w-auto rounded-xl bg-primary/10 border border-primary/20 px-6 py-3 text-sm font-bold text-primary hover:bg-primary hover:text-primary-foreground active:scale-95 transition-all flex items-center justify-center gap-2 shadow-sm">
                 <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                   <path d="M5 12h14"/><path d="M12 5v14"/>
                 </svg>
                 Add Another Course
               </button>
             </div>
           </div>

           {/* Sidebar: Prior CGPA Settings */}
           <div className="flex flex-col gap-6 rounded-2xl border border-border bg-card p-6 shadow-sm flex-1 w-full">
              <div className="flex justify-between items-center pb-4 border-b border-border">
                 <h2 className="text-lg font-black text-foreground">Cumulative Mode</h2>
                 <label className="flex cursor-pointer items-center gap-2 relative">
                    <input type="checkbox" checked={usePrior} onChange={(e) => setUsePrior(e.target.checked)} className="peer sr-only" />
                    <div className="w-11 h-6 bg-input border border-input-border rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary shadow-inner"></div>
                 </label>
              </div>

              <div className={`flex flex-col gap-4 transition-opacity duration-300 ${usePrior ? 'opacity-100' : 'opacity-40 pointer-events-none'}`}>
                 <p className="text-xs text-muted-foreground leading-relaxed">
                    Enter your historical academic record to combine it with this semester's current classes for a true Cumulative GPA (CGPA).
                 </p>
                 <div className="flex flex-col gap-2">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground ml-1">Prior Cumulative GPA</label>
                    <input type="number" min="0" max="5" step="0.01" value={priorGpa} onChange={(e) => setPriorGpa(e.target.value)} disabled={!usePrior} className="w-full rounded-xl border border-input-border bg-input px-4 py-3 text-sm font-bold text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 shadow-inner disabled:bg-surface" />
                 </div>
                 <div className="flex flex-col gap-2">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground ml-1">Prior Total Credits</label>
                    <input type="number" min="0" step="1" value={priorCredits} onChange={(e) => setPriorCredits(e.target.value)} disabled={!usePrior} className="w-full rounded-xl border border-input-border bg-input px-4 py-3 text-sm font-bold text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 shadow-inner disabled:bg-surface" />
                 </div>
              </div>
           </div>

        </div>
      </div>
    </ToolLayout>
  );
}
