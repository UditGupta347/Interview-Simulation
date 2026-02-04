import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Clock, Pause, Play } from 'lucide-react';
import { cn } from "@/lib/utils";

export default function InterviewTimer({ isActive, onTimeUpdate }) {
  const [seconds, setSeconds] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    let interval;
    if (isActive && !isPaused) {
      interval = setInterval(() => {
        setSeconds((prev) => {
          const newTime = prev + 1;
          if (onTimeUpdate) onTimeUpdate(newTime);
          return newTime;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isActive, isPaused, onTimeUpdate]);

  const formatTime = (totalSeconds) => {
    const hrs = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    
    if (hrs > 0) {
      return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getTimeColor = () => {
    if (seconds < 1800) return 'text-emerald-400'; 
    if (seconds < 2700) return 'text-amber-400'; 
    return 'text-red-400'; 
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex items-center gap-3 bg-slate-800/80 backdrop-blur-sm rounded-xl px-4 py-2.5 border border-slate-700"
    >
      <div className={cn("relative", seconds > 0 && "animate-pulse")}>
        <Clock className={cn("w-5 h-5 transition-colors", getTimeColor())} />
        {isActive && !isPaused && (
          <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-red-500 rounded-full" />
        )}
      </div>
      
      <span className={cn(
        "font-mono text-lg font-semibold tracking-wider transition-colors",
        getTimeColor()
      )}>
        {formatTime(seconds)}
      </span>

      <button
        onClick={() => setIsPaused(!isPaused)}
        className="p-1.5 rounded-lg hover:bg-slate-700/50 transition-colors"
        title={isPaused ? "Resume" : "Pause"}
      >
        {isPaused ? (
          <Play className="w-4 h-4 text-slate-400" />
        ) : (
          <Pause className="w-4 h-4 text-slate-400" />
        )}
      </button>
    </motion.div>
  );
}