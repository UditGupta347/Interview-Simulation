import React from 'react';
import { motion } from 'framer-motion';
import { 
  MessageSquare, Code2, Brain, CheckCircle2, 
  ChevronRight, Zap
} from 'lucide-react';
import { cn } from "@/lib/utils";

const phases = [
  { id: 'introduction', label: 'Intro', icon: MessageSquare },
  { id: 'core_questions', label: 'Core', icon: Code2 },
  { id: 'follow_up', label: 'Deep Dive', icon: Brain },
  { id: 'behavioral', label: 'Behavioral', icon: MessageSquare },
  { id: 'closing', label: 'Closing', icon: CheckCircle2 },
];

export default function ProgressIndicator({ 
  currentPhase, 
  questionCount, 
  difficultyLevel,
  totalQuestions = 10
}) {
  const currentIndex = phases.findIndex(p => p.id === currentPhase);
  const progress = Math.min((questionCount / totalQuestions) * 100, 100);

  return (
    <div className="space-y-4">
      {}
      <div className="flex items-center justify-between gap-1">
        {phases.map((phase, index) => {
          const Icon = phase.icon;
          const isActive = index === currentIndex;
          const isCompleted = index < currentIndex;
          
          return (
            <React.Fragment key={phase.id}>
              <motion.div
                initial={false}
                animate={{
                  scale: isActive ? 1.1 : 1,
                  opacity: isActive || isCompleted ? 1 : 0.5
                }}
                className="flex flex-col items-center gap-1"
              >
                <div className={cn(
                  "w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-300",
                  isActive && "bg-blue-500 text-white ring-2 ring-blue-500/30",
                  isCompleted && "bg-emerald-500/20 text-emerald-400",
                  !isActive && !isCompleted && "bg-slate-700 text-slate-500"
                )}>
                  <Icon className="w-4 h-4" />
                </div>
                <span className={cn(
                  "text-[10px] font-medium transition-colors",
                  isActive ? "text-blue-400" : "text-slate-500"
                )}>
                  {phase.label}
                </span>
              </motion.div>
              
              {index < phases.length - 1 && (
                <div className={cn(
                  "flex-1 h-0.5 mx-1 transition-colors",
                  isCompleted ? "bg-emerald-500/50" : "bg-slate-700"
                )} />
              )}
            </React.Fragment>
          );
        })}
      </div>

      {}
      <div className="relative">
        <div className="flex items-center justify-between text-xs text-slate-500 mb-1.5">
          <span>Question {questionCount} of ~{totalQuestions}</span>
          <span>{Math.round(progress)}% Complete</span>
        </div>
        <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="h-full bg-gradient-to-r from-blue-500 to-blue-400 rounded-full"
          />
        </div>
      </div>

      {}
      <div className="flex items-center gap-2">
        <Zap className={cn(
          "w-4 h-4 transition-colors",
          difficultyLevel >= 7 ? "text-red-400" :
          difficultyLevel >= 4 ? "text-amber-400" : "text-emerald-400"
        )} />
        <div className="flex gap-0.5">
          {[...Array(10)].map((_, i) => (
            <div
              key={i}
              className={cn(
                "w-2 h-4 rounded-sm transition-all duration-300",
                i < difficultyLevel 
                  ? difficultyLevel >= 7 ? "bg-red-500" :
                    difficultyLevel >= 4 ? "bg-amber-500" : "bg-emerald-500"
                  : "bg-slate-700"
              )}
            />
          ))}
        </div>
        <span className="text-xs text-slate-500">
          Difficulty: {difficultyLevel <= 3 ? 'Easy' : difficultyLevel <= 6 ? 'Medium' : 'Hard'}
        </span>
      </div>
    </div>
  );
}