"use client";

import { useState, useEffect } from "react";
import ToolLayout from "@/components/ToolLayout";

interface Course {
  id: string;
  name: string;
  grade: string;
  credits: string;
}

const GRADE_SCALE: Record<string, number> = {
  "A+": 4.0, "A": 4.0, "A-": 3.7,
  "B+": 3.3, "B": 3.0, "B-": 2.7,
  "C+": 2.3, "C": 2.0, "C-": 1.7,
  "D+": 1.3, "D": 1.0, "D-": 0.7,
  "F": 0.0
};

export default function GpaCalculatorPage() {
  const [courses, setCourses] = useState<Course[]>([
    { id: "1", name: "Math", grade: "A", credits: "3" },
    { id: "2", name: "Science", grade: "B+", credits: "4" },
    { id: "3", name: "History", grade: "A-", credits: "3" },
  ]);
  const [gpa, setGpa] = useState("0.00");
  const [totalCredits, setTotalCredits] = useState(0);

  useEffect(() => {
    let qualityPoints = 0;
    let creditsSum = 0;

    courses.forEach((c) => {
      const credits = parseFloat(c.credits) || 0;
      const point = GRADE_SCALE[c.grade];
      if (credits > 0 && point !== undefined) {
        qualityPoints += credits * point;
        creditsSum += credits;
      }
    });

    if (creditsSum > 0) {
      setGpa((qualityPoints / creditsSum).toFixed(2));
    } else {
      setGpa("0.00");
    }
    setTotalCredits(creditsSum);
  }, [courses]);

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
  };

  return (
    <ToolLayout
      title="GPA Calculator"
      description="Easily calculate your semester GPA and cumulative CGPA. Add your classes, credits, and grades to see your academic standing instantly."
      slug="gpa-calculator"
      howToUse={[
        "Step 1: Enter the name of your class or course (optional, but helps keep track).",
        "Step 2: Enter the number of credits (or weight) the class is worth (usually 1-4).",
        "Step 3: Select the letter grade you received or expect to receive.",
        "Step 4: Click 'Add Course' if you need to input more classes.",
        "Step 5: The calculator will instantly update your overall GPA and total credits in real-time.",
        "Step 6: Use the trash can icon to remove any courses or hit 'Reset All' to start over."
      ]}
      features={[
        "Standard 4.0 grading scale built-in automatically",
        "Supports plus and minus grades (A+, B-, C+)",
        "Real-time instant GPA calculation as you type",
        "Tracks total accumulated credits for your semester",
        "Add unlimited courses for cumulative CGPA calculation",
        "100% private - your grades are calculated locally and never saved to a server"
      ]}
      faqs={[
        {
          question: "How is GPA calculated?",
          answer: "GPA (Grade Point Average) is calculated by multiplying the grade value of a class by the number of credits for that class. This gives you 'quality points'. You then add up all the quality points and divide by the total number of credits.",
        },
        {
          question: "What is the standard 4.0 scale?",
          answer: "In the US, an 'A' is worth 4.0 points, a 'B' is 3.0, a 'C' is 2.0, a 'D' is 1.0, and an 'F' is 0.0. Pluses add 0.3 to the base score, while minuses subtract 0.3. Our calculator handles all this math for you automatically.",
        },
        {
          question: "What is the difference between GPA and CGPA?",
          answer: "GPA usually refers to your grade point average for a single semester or term. CGPA stands for Cumulative Grade Point Average, which is the average of all your grades across your entire academic program. You can use this calculator for both by just entering all your classes.",
        },
        {
          question: "Are my grades stored?",
          answer: "No! Privacy is our top priority. The GPA calculator runs entirely in your local browser using client-side JavaScript. We do not store, see, or collect your course names or grades.",
        },
      ]}
    >
      <div className="flex flex-col gap-8 max-w-4xl mx-auto w-full">
        {/* Results Banner */}
        <div className="flex flex-col sm:flex-row gap-4 items-center justify-between rounded-2xl bg-primary p-6 text-primary-foreground shadow-lg">
          <div className="flex flex-col items-center sm:items-start gap-1">
            <span className="text-sm font-medium opacity-90 uppercase tracking-widest">Total GPA</span>
            <span className="text-5xl font-black">{gpa}</span>
          </div>
          <div className="h-px w-full sm:h-12 sm:w-px bg-primary-foreground/20"></div>
          <div className="flex flex-col items-center sm:items-end gap-1">
            <span className="text-sm font-medium opacity-90 uppercase tracking-widest">Total Credits</span>
            <span className="text-3xl font-bold">{totalCredits}</span>
          </div>
        </div>

        {/* Courses Table */}
        <div className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-4 sm:p-6 shadow-sm">
          <div className="hidden sm:grid grid-cols-12 gap-4 text-sm font-bold text-foreground pb-2 border-b border-border">
            <div className="col-span-5">Course Name</div>
            <div className="col-span-3">Credits</div>
            <div className="col-span-3">Grade</div>
            <div className="col-span-1"></div>
          </div>

          <div className="flex flex-col gap-4">
            {courses.map((course, index) => (
              <div key={course.id} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end sm:items-center p-3 sm:p-0 rounded-lg border border-border sm:border-transparent bg-input sm:bg-transparent">
                <div className="sm:col-span-5 flex flex-col gap-1 w-full">
                  <label className="text-xs font-semibold text-muted-foreground sm:hidden">Course Name</label>
                  <input
                    type="text"
                    value={course.name}
                    onChange={(e) => updateCourse(course.id, "name", e.target.value)}
                    placeholder={`Class ${index + 1}`}
                    className="w-full rounded-lg border border-input-border bg-input px-3 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary/50"
                  />
                </div>
                
                <div className="sm:col-span-3 flex flex-col gap-1 w-full">
                  <label className="text-xs font-semibold text-muted-foreground sm:hidden">Credits</label>
                  <input
                    type="number"
                    min="0"
                    step="0.5"
                    value={course.credits}
                    onChange={(e) => updateCourse(course.id, "credits", e.target.value)}
                    className="w-full rounded-lg border border-input-border bg-input px-3 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary/50"
                  />
                </div>

                <div className="sm:col-span-3 flex flex-col gap-1 w-full">
                  <label className="text-xs font-semibold text-muted-foreground sm:hidden">Grade</label>
                  <select
                    value={course.grade}
                    onChange={(e) => updateCourse(course.id, "grade", e.target.value)}
                    className="w-full rounded-lg border border-input-border bg-input px-3 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary/50"
                  >
                    {Object.keys(GRADE_SCALE).map(grade => (
                      <option key={grade} value={grade}>{grade} ({GRADE_SCALE[grade].toFixed(1)})</option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-1 flex justify-end sm:justify-center w-full sm:w-auto mt-2 sm:mt-0">
                  <button
                    onClick={() => removeCourse(course.id)}
                    disabled={courses.length === 1}
                    className="p-2 text-muted-foreground hover:text-danger hover:bg-danger/10 rounded-md transition-colors disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-muted-foreground"
                    title="Remove Class"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/>
                    </svg>
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 pt-4 border-t border-border mt-2">
            <button
              onClick={clearAll}
              className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              Reset All
            </button>
            <button
              onClick={addCourse}
              className="w-full sm:w-auto rounded-xl bg-primary/10 px-6 py-2.5 text-sm font-bold text-primary hover:bg-primary/20 active:scale-95 transition-all flex items-center justify-center gap-2"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14"/><path d="M12 5v14"/>
              </svg>
              Add Course
            </button>
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
