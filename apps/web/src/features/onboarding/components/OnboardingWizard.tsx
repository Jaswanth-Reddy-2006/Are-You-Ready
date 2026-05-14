"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Button, Input, Card } from "@repo/ui";

const STEPS = [
  {
    id: "academic",
    title: "Academic Background",
    subtitle: "Tell us about your studies",
  },
  {
    id: "goals",
    title: "Placement Goals",
    subtitle: "What are your target roles?",
  },
  {
    id: "skills",
    title: "Current Skills",
    subtitle: "Rate your confidence level",
  },
];

export function OnboardingWizard() {
  const [currentStep, setCurrentStep] = useState(0);
  const router = useRouter();

  const handleNext = () => {
    if (currentStep < STEPS.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      router.push("/dashboard");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-2xl">
        <div className="mb-8">
          <div className="flex justify-between items-center mb-2">
            {STEPS.map((step, index) => (
              <div
                key={step.id}
                className={`flex-1 h-2 mx-1 rounded-full ${
                  index <= currentStep ? "bg-primary" : "bg-muted"
                }`}
              />
            ))}
          </div>
          <h1 className="text-3xl font-bold">{STEPS[currentStep].title}</h1>
          <p className="text-muted-foreground">{STEPS[currentStep].subtitle}</p>
        </div>

        <Card className="p-6 md:p-8 overflow-hidden relative min-h-[400px] flex flex-col justify-between">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ x: 50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -50, opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              {currentStep === 0 && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Degree & Branch</label>
                    <Input placeholder="e.g. B.Tech Computer Science" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Graduation Year</label>
                    <Input placeholder="2025" type="number" />
                  </div>
                </div>
              )}
              {currentStep === 1 && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Target Companies</label>
                    <Input placeholder="e.g. Google, Amazon, Microsoft" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Preferred Roles</label>
                    <Input placeholder="e.g. Software Engineer, Frontend Developer" />
                  </div>
                </div>
              )}
              {currentStep === 2 && (
                <div className="space-y-6">
                  {["Data Structures", "System Design", "Core Subjects", "Communication"].map((skill) => (
                    <div key={skill} className="space-y-2">
                      <label className="text-sm font-medium flex justify-between">
                        <span>{skill}</span>
                        <span className="text-muted-foreground">Confidence: 1-10</span>
                      </label>
                      <input
                        type="range"
                        min="1"
                        max="10"
                        className="w-full accent-primary"
                        defaultValue="5"
                      />
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          <div className="mt-8 flex justify-between">
            <Button
              variant="outline"
              onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
              disabled={currentStep === 0}
            >
              Back
            </Button>
            <Button onClick={handleNext}>
              {currentStep === STEPS.length - 1 ? "Complete Setup" : "Next Step"}
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
