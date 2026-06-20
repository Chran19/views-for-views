"use client";

import React, { useState } from "react";
import ToolLayout from "@/components/ToolLayout";

const QUESTIONS = [
  {
    question: "What does HTTP stand for?",
    options: ["HyperText Transfer Protocol", "HyperText Transmission Protocol", "HyperLink Transfer Protocol", "HyperText Technology Protocol"],
    answer: "HyperText Transfer Protocol"
  },
  {
    question: "Which language is primarily used for styling web pages?",
    options: ["HTML", "Python", "CSS", "JavaScript"],
    answer: "CSS"
  },
  {
    question: "What does API stand for?",
    options: ["Application Programming Interface", "Advanced Program Integration", "Application Process Interface", "Automated Programming Interface"],
    answer: "Application Programming Interface"
  },
  {
    question: "Which company developed React?",
    options: ["Google", "Facebook", "Microsoft", "Twitter"],
    answer: "Facebook"
  },
  {
    question: "What is the primary function of a DNS?",
    options: ["To style web pages", "To translate domain names to IP addresses", "To securely encrypt data", "To render 3D graphics"],
    answer: "To translate domain names to IP addresses"
  },
  {
    question: "Which of the following is not a NoSQL database?",
    options: ["MongoDB", "Cassandra", "Redis", "PostgreSQL"],
    answer: "PostgreSQL"
  },
  {
    question: "What does DOM stand for in web development?",
    options: ["Document Object Model", "Data Object Model", "Digital Oriented Machine", "Document Oriented Model"],
    answer: "Document Object Model"
  },
  {
    question: "What does CSS stand for?",
    options: ["Computer Style Sheets", "Cascading Style Sheets", "Creative Style Sheets", "Colorful Style Sheets"],
    answer: "Cascading Style Sheets"
  },
  {
    question: "Which HTML attribute is used to define inline styles?",
    options: ["class", "style", "font", "styles"],
    answer: "style"
  },
  {
    question: "What does JSON stand for?",
    options: ["JavaScript Object Notation", "JavaScript Online Node", "Java Standard Output Network", "JavaScript Output Name"],
    answer: "JavaScript Object Notation"
  }
];

export default function TriviaQuizGame() {
  const [gameState, setGameState] = useState<"start" | "playing" | "gameover">("start");
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);

  const startGame = () => {
    // We could shuffle questions here if we wanted
    setScore(0);
    setCurrentQuestionIndex(0);
    setSelectedAnswer(null);
    setGameState("playing");
  };

  const handleAnswer = (option: string) => {
    if (selectedAnswer !== null) return; // Already answered
    setSelectedAnswer(option);

    const isCorrect = option === QUESTIONS[currentQuestionIndex].answer;
    if (isCorrect) {
      setScore(score + 1);
    }

    setTimeout(() => {
      if (currentQuestionIndex < QUESTIONS.length - 1) {
        setCurrentQuestionIndex(currentQuestionIndex + 1);
        setSelectedAnswer(null);
      } else {
        setGameState("gameover");
      }
    }, 1500);
  };

  const currentQ = QUESTIONS[currentQuestionIndex];

  return (
    <ToolLayout
      title="Trivia Quiz"
      description="Test your knowledge of tech and web development with this quick trivia quiz."
      slug="trivia-quiz"
      howToUse={[
        "Click Start Game.",
        "Read the question and select the correct multiple-choice answer.",
        "Get your final score at the end of 10 questions."
      ]}
      features={[
        "Instant feedback",
        "Score tracking"
      ]}
      faqs={[
        { question: "How does the Trivia Quiz Game work?", answer: "Our Trivia Quiz is a fast-paced, multiple-choice testing game. You are presented with a series of 10 questions. For each question, you must select the correct answer from four possible options. Your goal is to get as many correct as possible to achieve a perfect score." },
        { question: "What topics are included in the trivia questions?", answer: "The questions are carefully curated to test your general knowledge of technology, computer science, and web development. Topics range from HTML and CSS basics to database architectures and internet history." },
        { question: "Do I get immediate feedback on my answers?", answer: "Yes! The moment you click an option, the game instantly reveals if you were right or wrong. Correct answers highlight in green, while incorrect choices turn red. This immediate feedback makes it a great learning tool." },
        { question: "Is there a time limit for each question?", answer: "No, our trivia quiz is untimed. You can take as much time as you need to read the question, consider the options, and make an educated guess. It's designed to be a stress-free educational experience." },
        { question: "Can I change my answer after clicking?", answer: "No. Once you click on an option, your answer is locked in, graded, and the game automatically prepares the next question. Choose carefully!" }
      ]}
    >
      <div className="flex flex-col items-center gap-6 max-w-2xl mx-auto">
        
        {gameState === "start" && (
          <div className="bg-surface border border-border p-8 rounded-3xl text-center w-full shadow-sm">
            <h3 className="text-3xl font-black mb-4">Tech Trivia</h3>
            <p className="text-muted-foreground mb-8">10 Questions to test your knowledge.</p>
            <button onClick={startGame} className="w-full sm:w-auto px-10 py-4 bg-primary hover:bg-primary/90 text-white font-bold rounded-xl transition-colors">
              Start Quiz
            </button>
          </div>
        )}

        {gameState === "playing" && (
          <div className="w-full">
            <div className="flex justify-between items-center mb-6">
              <span className="font-bold text-muted-foreground">Question {currentQuestionIndex + 1} of {QUESTIONS.length}</span>
              <span className="font-bold text-primary">Score: {score}</span>
            </div>

            <div className="bg-surface border border-border p-6 sm:p-10 rounded-3xl shadow-sm w-full">
              <h2 className="text-xl sm:text-2xl font-bold mb-8 text-center">{currentQ.question}</h2>
              
              <div className="grid grid-cols-1 gap-4">
                {currentQ.options.map((option, index) => {
                  let btnClass = "bg-background border-border text-foreground hover:border-primary hover:bg-primary/5";
                  
                  if (selectedAnswer !== null) {
                    if (option === currentQ.answer) {
                      btnClass = "bg-success text-white border-success"; // Correct answer is highlighted green
                    } else if (option === selectedAnswer) {
                      btnClass = "bg-destructive text-white border-destructive"; // Wrong selected is red
                    } else {
                      btnClass = "opacity-50 border-border bg-background"; // Others fade
                    }
                  }

                  return (
                    <button
                      key={index}
                      onClick={() => handleAnswer(option)}
                      disabled={selectedAnswer !== null}
                      className={`p-4 border-2 rounded-xl font-medium text-left transition-all ${btnClass}`}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {gameState === "gameover" && (
          <div className="bg-surface border border-border p-10 rounded-3xl text-center w-full shadow-sm">
            <h3 className="text-4xl font-black mb-2">Quiz Complete!</h3>
            <p className="text-lg text-muted-foreground mb-8">You scored {score} out of {QUESTIONS.length}</p>
            
            <div className="w-full bg-muted h-4 rounded-full overflow-hidden mb-8">
              <div 
                className="h-full bg-primary" 
                style={{ width: `${(score / QUESTIONS.length) * 100}%` }}
              ></div>
            </div>

            <button onClick={startGame} className="w-full sm:w-auto px-10 py-4 bg-primary hover:bg-primary/90 text-white font-bold rounded-xl transition-colors">
              Play Again
            </button>
          </div>
        )}

      </div>
    </ToolLayout>
  );
}
