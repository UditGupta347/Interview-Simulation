import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Code2, Layout, Server, Layers, Brain, 
  Briefcase, Users, Binary, Building2, MessageSquare,
  ChevronRight, Sparkles, Upload, User, Mic, KeyboardIcon
} from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

const roles = [
  { id: 'software_engineer', label: 'Software Engineer', icon: Code2, color: 'from-blue-500 to-cyan-500' },
  { id: 'frontend', label: 'Frontend Developer', icon: Layout, color: 'from-purple-500 to-pink-500' },
  { id: 'backend', label: 'Backend Developer', icon: Server, color: 'from-green-500 to-emerald-500' },
  { id: 'fullstack', label: 'Full Stack Developer', icon: Layers, color: 'from-orange-500 to-amber-500' },
  { id: 'data_ml', label: 'Data / ML Engineer', icon: Brain, color: 'from-indigo-500 to-violet-500' },
];

const experienceLevels = [
  { id: 'fresher', label: 'Fresher', desc: '0-1 year', icon: Sparkles },
  { id: '1_3_years', label: 'Junior', desc: '1-3 years', icon: User },
  { id: '3_5_years', label: 'Mid-Level', desc: '3-5 years', icon: Briefcase },
  { id: '5_plus_years', label: 'Senior', desc: '5+ years', icon: Building2 },
];

const interviewTypes = [
  { id: 'hr', label: 'HR Round', desc: 'Culture fit & soft skills', icon: Users },
  { id: 'technical', label: 'Technical', desc: 'Core concepts & coding', icon: Code2 },
  { id: 'dsa', label: 'DSA', desc: 'Data structures & algorithms', icon: Binary },
  { id: 'system_design', label: 'System Design', desc: 'Architecture & scalability', icon: Building2 },
  { id: 'behavioral', label: 'Behavioral', desc: 'STAR method questions', icon: MessageSquare },
  { id: 'mixed', label: 'Mixed Round', desc: 'Comprehensive interview', icon: Layers },
];

const interviewModes = [
  { 
    id: 'chat', 
    label: 'Chat Mode', 
    desc: 'Type your answers',
    icon: KeyboardIcon,
    color: 'from-blue-500 to-cyan-500',
    features: ['Type at your pace', 'Edit before sending', 'Perfect for detailed answers']
  },
  { 
    id: 'voice', 
    label: 'Voice Mode', 
    desc: 'Speak naturally',
    icon: Mic,
    color: 'from-purple-500 to-pink-500',
    features: ['Real interview feel', 'AI speaks back', 'Practice communication']
  }
];

export default function InterviewSetup({ onStart }) {
  const [step, setStep] = useState(1);
  const [config, setConfig] = useState({
    role: '',
    experience_level: '',
    interview_type: '',
    interview_mode: '',
    candidate_name: '',
    resume_context: ''
  });

  const handleSelect = (field, value) => {
    setConfig(prev => ({ ...prev, [field]: value }));
  };

  const canProceed = () => {
    if (step === 1) return config.role;
    if (step === 2) return config.experience_level;
    if (step === 3) return config.interview_type;
    if (step === 4) return config.interview_mode;
    return config.candidate_name;
  };

  const handleNext = () => {
    if (step < 5) setStep(step + 1);
    else onStart(config);
  };

  const handleBack = () => {
    if (step > 1) setStep(step - 1);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white">
      <div className="max-w-4xl mx-auto px-4 py-12">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-500/10 border border-blue-500/20 mb-6">
            <Sparkles className="w-4 h-4 text-blue-400" />
            <span className="text-sm text-blue-300">AI-Powered Interview Simulator</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-white via-blue-100 to-blue-300 bg-clip-text text-transparent">
            Real Interview Experience
          </h1>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto">
            Practice with an AI interviewer that adapts to your level and provides honest, actionable feedback.
          </p>
        </motion.div>

        {/* Progress Steps */}
        <div className="flex items-center justify-center gap-2 mb-12">
          {[1, 2, 3, 4, 5].map((s) => (
            <React.Fragment key={s}>
              <motion.div
                className={cn(
                  "w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium transition-all duration-300",
                  s === step ? "bg-blue-500 text-white scale-110" :
                  s < step ? "bg-blue-500/20 text-blue-300 border border-blue-500/50" :
                  "bg-slate-800 text-slate-500"
                )}
                whileHover={{ scale: s <= step ? 1.05 : 1 }}
              >
                {s}
              </motion.div>
              {s < 5 && (
                <div className={cn(
                  "w-12 h-0.5 transition-all duration-300",
                  s < step ? "bg-blue-500/50" : "bg-slate-700"
                )} />
              )}
            </React.Fragment>
          ))}
        </div>

        {/* Step Content */}
        <motion.div
          key={step}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3 }}
        >
          {step === 1 && (
            <div>
              <h2 className="text-2xl font-semibold mb-2 text-center">Select Your Target Role</h2>
              <p className="text-slate-400 text-center mb-8">Choose the position you're preparing for</p>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {roles.map((role) => {
                  const Icon = role.icon;
                  const isSelected = config.role === role.id;
                  return (
                    <motion.button
                      key={role.id}
                      onClick={() => handleSelect('role', role.id)}
                      whileHover={{ scale: 1.02, y: -2 }}
                      whileTap={{ scale: 0.98 }}
                      className={cn(
                        "relative p-6 rounded-2xl border-2 text-left transition-all duration-300 overflow-hidden group",
                        isSelected 
                          ? "border-blue-500 bg-blue-500/10" 
                          : "border-slate-700 bg-slate-800/50 hover:border-slate-600"
                      )}
                    >
                      <div className={cn(
                        "absolute inset-0 opacity-0 transition-opacity duration-300 bg-gradient-to-br",
                        role.color,
                        isSelected && "opacity-10"
                      )} />
                      <div className="relative">
                        <div className={cn(
                          "w-12 h-12 rounded-xl flex items-center justify-center mb-4 bg-gradient-to-br",
                          role.color
                        )}>
                          <Icon className="w-6 h-6 text-white" />
                        </div>
                        <h3 className="font-semibold text-lg mb-1">{role.label}</h3>
                        {isSelected && (
                          <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="absolute top-4 right-4 w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center"
                          >
                            <ChevronRight className="w-4 h-4" />
                          </motion.div>
                        )}
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 2 && (
            <div>
              <h2 className="text-2xl font-semibold mb-2 text-center">Your Experience Level</h2>
              <p className="text-slate-400 text-center mb-8">Questions will be calibrated to your experience</p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {experienceLevels.map((level) => {
                  const Icon = level.icon;
                  const isSelected = config.experience_level === level.id;
                  return (
                    <motion.button
                      key={level.id}
                      onClick={() => handleSelect('experience_level', level.id)}
                      whileHover={{ scale: 1.02, y: -2 }}
                      whileTap={{ scale: 0.98 }}
                      className={cn(
                        "p-6 rounded-2xl border-2 text-center transition-all duration-300",
                        isSelected 
                          ? "border-blue-500 bg-blue-500/10" 
                          : "border-slate-700 bg-slate-800/50 hover:border-slate-600"
                      )}
                    >
                      <Icon className={cn(
                        "w-8 h-8 mx-auto mb-3 transition-colors",
                        isSelected ? "text-blue-400" : "text-slate-400"
                      )} />
                      <h3 className="font-semibold mb-1">{level.label}</h3>
                      <p className="text-sm text-slate-500">{level.desc}</p>
                    </motion.button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 3 && (
            <div>
              <h2 className="text-2xl font-semibold mb-2 text-center">Interview Type</h2>
              <p className="text-slate-400 text-center mb-8">Select the interview round to practice</p>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {interviewTypes.map((type) => {
                  const Icon = type.icon;
                  const isSelected = config.interview_type === type.id;
                  return (
                    <motion.button
                      key={type.id}
                      onClick={() => handleSelect('interview_type', type.id)}
                      whileHover={{ scale: 1.02, y: -2 }}
                      whileTap={{ scale: 0.98 }}
                      className={cn(
                        "p-5 rounded-2xl border-2 text-left transition-all duration-300",
                        isSelected 
                          ? "border-blue-500 bg-blue-500/10" 
                          : "border-slate-700 bg-slate-800/50 hover:border-slate-600"
                      )}
                    >
                      <div className="flex items-start gap-4">
                        <div className={cn(
                          "w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 transition-colors",
                          isSelected ? "bg-blue-500 text-white" : "bg-slate-700 text-slate-400"
                        )}>
                          <Icon className="w-5 h-5" />
                        </div>
                        <div>
                          <h3 className="font-semibold mb-1">{type.label}</h3>
                          <p className="text-sm text-slate-500">{type.desc}</p>
                        </div>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 4 && (
            <div>
              <h2 className="text-2xl font-semibold mb-2 text-center">Choose Your Mode</h2>
              <p className="text-slate-400 text-center mb-8">How would you like to conduct the interview?</p>
              
              <div className="grid md:grid-cols-2 gap-6 max-w-3xl mx-auto">
                {interviewModes.map((mode) => {
                  const Icon = mode.icon;
                  const isSelected = config.interview_mode === mode.id;
                  return (
                    <motion.button
                      key={mode.id}
                      onClick={() => handleSelect('interview_mode', mode.id)}
                      whileHover={{ scale: 1.02, y: -2 }}
                      whileTap={{ scale: 0.98 }}
                      className={cn(
                        "relative p-6 rounded-2xl border-2 text-left transition-all duration-300 overflow-hidden",
                        isSelected 
                          ? "border-blue-500 bg-blue-500/10" 
                          : "border-slate-700 bg-slate-800/50 hover:border-slate-600"
                      )}
                    >
                      <div className={cn(
                        "absolute inset-0 opacity-0 transition-opacity duration-300 bg-gradient-to-br",
                        mode.color,
                        isSelected && "opacity-10"
                      )} />
                      
                      <div className="relative">
                        <div className={cn(
                          "w-14 h-14 rounded-xl flex items-center justify-center mb-4 bg-gradient-to-br",
                          mode.color
                        )}>
                          <Icon className="w-7 h-7 text-white" />
                        </div>
                        
                        <h3 className="text-xl font-semibold mb-1">{mode.label}</h3>
                        <p className="text-slate-400 text-sm mb-4">{mode.desc}</p>
                        
                        <ul className="space-y-2">
                          {mode.features.map((feature, idx) => (
                            <li key={idx} className="flex items-start gap-2 text-sm text-slate-500">
                              <ChevronRight className="w-4 h-4 flex-shrink-0 mt-0.5" />
                              <span>{feature}</span>
                            </li>
                          ))}
                        </ul>
                        
                        {isSelected && (
                          <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="absolute top-4 right-4 w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center"
                          >
                            <ChevronRight className="w-5 h-5 text-white" />
                          </motion.div>
                        )}
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="max-w-xl mx-auto">
              <h2 className="text-2xl font-semibold mb-2 text-center">Final Details</h2>
              <p className="text-slate-400 text-center mb-8">Tell us a bit about yourself</p>
              
              <div className="space-y-6">
                <div>
                  <Label htmlFor="name" className="text-slate-300 mb-2 block">Your Name *</Label>
                  <Input
                    id="name"
                    value={config.candidate_name}
                    onChange={(e) => handleSelect('candidate_name', e.target.value)}
                    placeholder="Enter your name"
                    className="bg-slate-800 border-slate-700 text-white placeholder:text-slate-500 h-12"
                  />
                </div>
                
                <div>
                  <Label htmlFor="resume" className="text-slate-300 mb-2 block">
                    Background / Resume Summary (Optional)
                  </Label>
                  <Textarea
                    id="resume"
                    value={config.resume_context}
                    onChange={(e) => handleSelect('resume_context', e.target.value)}
                    placeholder="Paste your resume summary or describe your background. This helps personalize questions..."
                    className="bg-slate-800 border-slate-700 text-white placeholder:text-slate-500 min-h-[150px] resize-none"
                  />
                  <p className="text-xs text-slate-500 mt-2">
                    Adding context enables resume-based questions and more realistic scenarios.
                  </p>
                </div>
              </div>
            </div>
          )}
        </motion.div>

        {}
        <div className="flex justify-between items-center mt-12">
          <Button
            variant="ghost"
            onClick={handleBack}
            disabled={step === 1}
            className="text-slate-400 hover:text-white hover:bg-slate-800"
          >
            Back
          </Button>
          
          <Button
            onClick={handleNext}
            disabled={!canProceed()}
            className={cn(
              "px-8 h-12 rounded-xl font-medium transition-all duration-300",
              canProceed()
                ? "bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white"
                : "bg-slate-800 text-slate-500 cursor-not-allowed"
            )}
          >
            {step === 5 ? (
              <>
                Start Interview
                <ChevronRight className="w-5 h-5 ml-2" />
              </>
            ) : (
              <>
                Continue
                <ChevronRight className="w-5 h-5 ml-2" />
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}