import React from 'react';
import { motion } from 'framer-motion';
import { 
  Trophy, Target, TrendingUp, TrendingDown, 
  Brain, MessageSquare, Zap, Shield,
  CheckCircle2, XCircle, AlertTriangle, Lightbulb,
  ArrowRight, Download, RotateCcw, ChevronDown, ChevronUp
} from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

const verdictConfig = {
  strong_hire: {
    label: 'Strong Hire',
    color: 'from-emerald-500 to-green-500',
    bg: 'bg-emerald-500/10',
    border: 'border-emerald-500/30',
    text: 'text-emerald-400',
    icon: Trophy,
    description: 'Exceptional performance. You demonstrated strong competency across all areas.'
  },
  hire: {
    label: 'Hire',
    color: 'from-blue-500 to-cyan-500',
    bg: 'bg-blue-500/10',
    border: 'border-blue-500/30',
    text: 'text-blue-400',
    icon: CheckCircle2,
    description: 'Good performance. You showed solid skills with room for growth.'
  },
  borderline: {
    label: 'Borderline',
    color: 'from-amber-500 to-orange-500',
    bg: 'bg-amber-500/10',
    border: 'border-amber-500/30',
    text: 'text-amber-400',
    icon: AlertTriangle,
    description: 'Mixed performance. Some strong areas but significant improvements needed.'
  },
  no_hire: {
    label: 'No Hire',
    color: 'from-red-500 to-rose-500',
    bg: 'bg-red-500/10',
    border: 'border-red-500/30',
    text: 'text-red-400',
    icon: XCircle,
    description: 'Below expectations. Requires substantial preparation before re-interviewing.'
  }
};

const skillIcons = {
  technical_knowledge: Brain,
  problem_solving: Target,
  communication: MessageSquare,
  confidence: Zap,
  interview_readiness: Shield
};

function ScoreGauge({ score, label, icon: Icon }) {
  const getColor = (s) => {
    if (s >= 80) return { ring: 'text-emerald-500', bg: 'bg-emerald-500/20' };
    if (s >= 60) return { ring: 'text-blue-500', bg: 'bg-blue-500/20' };
    if (s >= 40) return { ring: 'text-amber-500', bg: 'bg-amber-500/20' };
    return { ring: 'text-red-500', bg: 'bg-red-500/20' };
  };
  
  const colors = getColor(score);
  const circumference = 2 * Math.PI * 40;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-24 h-24">
        <svg className="w-24 h-24 -rotate-90" viewBox="0 0 100 100">
          <circle
            cx="50"
            cy="50"
            r="40"
            fill="none"
            stroke="currentColor"
            strokeWidth="8"
            className="text-slate-800"
          />
          <motion.circle
            cx="50"
            cy="50"
            r="40"
            fill="none"
            stroke="currentColor"
            strokeWidth="8"
            strokeLinecap="round"
            className={colors.ring}
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1, ease: "easeOut", delay: 0.2 }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className={cn("text-2xl font-bold", colors.ring)}>{score}</span>
        </div>
      </div>
      <div className={cn("mt-2 p-2 rounded-lg", colors.bg)}>
        <Icon className={cn("w-4 h-4 mx-auto", colors.ring)} />
      </div>
      <span className="text-sm text-slate-400 mt-1 text-center">{label}</span>
    </div>
  );
}

export default function EvaluationReport({ evaluation, onRetry, onHome }) {
  const [expandedSection, setExpandedSection] = React.useState(null);
  
  if (!evaluation) return null;
  
  const verdict = verdictConfig[evaluation.overall_verdict] || verdictConfig.borderline;
  const VerdictIcon = verdict.icon;

  const skills = [
    { key: 'technical_knowledge', label: 'Technical' },
    { key: 'problem_solving', label: 'Problem Solving' },
    { key: 'communication', label: 'Communication' },
    { key: 'confidence', label: 'Confidence' },
    { key: 'interview_readiness', label: 'Readiness' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-3xl md:text-4xl font-bold mb-2">Interview Complete</h1>
          <p className="text-slate-400">Here's your detailed performance analysis</p>
        </motion.div>

        {}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className={cn(
            "relative overflow-hidden rounded-2xl border p-6 mb-8",
            verdict.bg, verdict.border
          )}
        >
          <div className="absolute top-0 right-0 w-48 h-48 bg-gradient-to-br opacity-20 blur-3xl -translate-y-1/2 translate-x-1/2" 
               style={{ background: `linear-gradient(to bottom right, ${verdict.color.split(' ')[1].replace('to-', '')})` }} />
          
          <div className="relative flex flex-col md:flex-row items-center gap-6">
            <div className={cn(
              "w-24 h-24 rounded-2xl flex items-center justify-center bg-gradient-to-br",
              verdict.color
            )}>
              <VerdictIcon className="w-12 h-12 text-white" />
            </div>
            
            <div className="text-center md:text-left flex-1">
              <p className="text-sm text-slate-400 uppercase tracking-wider mb-1">Final Verdict</p>
              <h2 className={cn("text-4xl font-bold mb-2", verdict.text)}>{verdict.label}</h2>
              <p className="text-slate-300">{verdict.description}</p>
            </div>
            
            <div className="text-center">
              <div className={cn(
                "text-6xl font-bold bg-gradient-to-br bg-clip-text text-transparent",
                verdict.color
              )}>
                {evaluation.overall_score}
              </div>
              <p className="text-slate-400">Overall Score</p>
            </div>
          </div>
        </motion.div>

        {}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="bg-slate-900/50 border-slate-800 mb-6">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Target className="w-5 h-5 text-blue-400" />
                Skills Assessment
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
                {skills.map(({ key, label }) => (
                  <ScoreGauge
                    key={key}
                    score={evaluation[key]?.score || 0}
                    label={label}
                    icon={skillIcons[key]}
                  />
                ))}
              </div>
              
              {}
              <div className="mt-8 space-y-4">
                {skills.map(({ key, label }) => {
                  const skill = evaluation[key];
                  if (!skill?.feedback) return null;
                  
                  return (
                    <div key={key} className="p-4 bg-slate-800/50 rounded-xl">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium text-slate-200">{label}</span>
                        <span className={cn(
                          "text-sm font-semibold",
                          skill.score >= 70 ? "text-emerald-400" : 
                          skill.score >= 50 ? "text-amber-400" : "text-red-400"
                        )}>
                          {skill.score}/100
                        </span>
                      </div>
                      <Progress value={skill.score} className="h-1.5 mb-2" />
                      <p className="text-sm text-slate-400">{skill.feedback}</p>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {}
        <div className="grid md:grid-cols-2 gap-6 mb-6">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Card className="bg-slate-900/50 border-slate-800 h-full">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-emerald-400" />
                  Strengths
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {evaluation.strengths?.map((strength, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
                      <span className="text-slate-300">{strength}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
          >
            <Card className="bg-slate-900/50 border-slate-800 h-full">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <TrendingDown className="w-5 h-5 text-red-400" />
                  Areas to Improve
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {evaluation.weaknesses?.map((weakness, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <XCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                      <span className="text-slate-300">{weakness}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="grid md:grid-cols-2 gap-6 mb-6"
        >
          {evaluation.mistakes?.length > 0 && (
            <Card className="bg-slate-900/50 border-slate-800">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-amber-400" />
                  Key Mistakes
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {evaluation.mistakes.map((mistake, i) => (
                    <li key={i} className="flex items-start gap-3 p-3 bg-amber-500/5 rounded-lg border border-amber-500/10">
                      <span className="w-6 h-6 rounded-full bg-amber-500/20 flex items-center justify-center text-xs text-amber-400 flex-shrink-0">
                        {i + 1}
                      </span>
                      <span className="text-slate-300">{mistake}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}

          {evaluation.improvements?.length > 0 && (
            <Card className="bg-slate-900/50 border-slate-800">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Lightbulb className="w-5 h-5 text-blue-400" />
                  Action Items
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {evaluation.improvements.map((improvement, i) => (
                    <li key={i} className="flex items-start gap-3 p-3 bg-blue-500/5 rounded-lg border border-blue-500/10">
                      <ArrowRight className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
                      <span className="text-slate-300">{improvement}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}
        </motion.div>

        {}
        {evaluation.detailed_analysis && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
          >
            <Card className="bg-slate-900/50 border-slate-800 mb-6">
              <CardHeader
                className="cursor-pointer"
                onClick={() => setExpandedSection(expandedSection === 'analysis' ? null : 'analysis')}
              >
                <CardTitle className="text-white flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <Brain className="w-5 h-5 text-purple-400" />
                    Detailed Analysis
                  </span>
                  {expandedSection === 'analysis' ? (
                    <ChevronUp className="w-5 h-5 text-slate-400" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-slate-400" />
                  )}
                </CardTitle>
              </CardHeader>
              {expandedSection === 'analysis' && (
                <CardContent>
                  <p className="text-slate-300 whitespace-pre-wrap leading-relaxed">
                    {evaluation.detailed_analysis}
                  </p>
                </CardContent>
              )}
            </Card>
          </motion.div>
        )}

        {}
        {evaluation.question_by_question?.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
          >
            <Card className="bg-slate-900/50 border-slate-800 mb-8">
              <CardHeader
                className="cursor-pointer"
                onClick={() => setExpandedSection(expandedSection === 'questions' ? null : 'questions')}
              >
                <CardTitle className="text-white flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <MessageSquare className="w-5 h-5 text-cyan-400" />
                    Question Analysis ({evaluation.question_by_question.length} questions)
                  </span>
                  {expandedSection === 'questions' ? (
                    <ChevronUp className="w-5 h-5 text-slate-400" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-slate-400" />
                  )}
                </CardTitle>
              </CardHeader>
              {expandedSection === 'questions' && (
                <CardContent className="space-y-4">
                  {evaluation.question_by_question.map((qa, i) => (
                    <div key={i} className="p-4 bg-slate-800/50 rounded-xl border border-slate-700">
                      <div className="flex items-start justify-between gap-4 mb-3">
                        <p className="font-medium text-slate-200">{qa.question}</p>
                        <span className={cn(
                          "px-2 py-1 rounded text-xs font-semibold flex-shrink-0",
                          qa.score >= 70 ? "bg-emerald-500/20 text-emerald-400" :
                          qa.score >= 50 ? "bg-amber-500/20 text-amber-400" : "bg-red-500/20 text-red-400"
                        )}>
                          {qa.score}/100
                        </span>
                      </div>
                      <div className="flex items-center gap-2 mb-2">
                        <span className={cn(
                          "text-xs px-2 py-0.5 rounded-full",
                          qa.answer_quality === 'excellent' ? "bg-emerald-500/20 text-emerald-300" :
                          qa.answer_quality === 'good' ? "bg-blue-500/20 text-blue-300" :
                          qa.answer_quality === 'fair' ? "bg-amber-500/20 text-amber-300" : "bg-red-500/20 text-red-300"
                        )}>
                          {qa.answer_quality}
                        </span>
                      </div>
                      <p className="text-sm text-slate-400">{qa.feedback}</p>
                    </div>
                  ))}
                </CardContent>
              )}
            </Card>
          </motion.div>
        )}

        {}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9 }}
          className="flex flex-col sm:flex-row gap-4 justify-center"
        >
          <Button
            onClick={onRetry}
            variant="outline"
            size="lg"
            className="border-slate-700 text-slate-300 hover:bg-slate-800"
          >
            <RotateCcw className="w-5 h-5 mr-2" />
            Practice Again
          </Button>
          <Button
            onClick={onHome}
            size="lg"
            className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white"
          >
            New Interview
            <ArrowRight className="w-5 h-5 ml-2" />
          </Button>
        </motion.div>
      </div>
    </div>
  );
}