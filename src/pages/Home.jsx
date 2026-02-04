import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../utils';
import { motion } from 'framer-motion';
import {
  Sparkles, ChevronRight, Play, Target, Brain,
  MessageSquare, TrendingUp, Shield, Zap, Check,
  Code2, Layout, Server, Layers, Users, Binary, Building2
} from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const features = [
  {
    icon: Brain,
    title: 'Adaptive Difficulty',
    description: 'Questions adjust based on your performance in real-time',
    color: 'from-purple-500 to-violet-500'
  },
  {
    icon: MessageSquare,
    title: 'Realistic Pressure',
    description: 'Experience authentic interview dynamics with probing follow-ups',
    color: 'from-blue-500 to-cyan-500'
  },
  {
    icon: Target,
    title: 'Detailed Feedback',
    description: 'Get comprehensive evaluation with actionable improvements',
    color: 'from-emerald-500 to-green-500'
  },
  {
    icon: TrendingUp,
    title: 'Track Progress',
    description: 'Monitor your improvement across multiple interview sessions',
    color: 'from-orange-500 to-amber-500'
  }
];

const roles = [
  { icon: Code2, label: 'Software Engineer' },
  { icon: Layout, label: 'Frontend Developer' },
  { icon: Server, label: 'Backend Developer' },
  { icon: Layers, label: 'Full Stack' },
  { icon: Brain, label: 'Data/ML Engineer' }
];

const interviewTypes = [
  { icon: Users, label: 'HR Round' },
  { icon: Code2, label: 'Technical' },
  { icon: Binary, label: 'DSA' },
  { icon: Building2, label: 'System Design' },
  { icon: MessageSquare, label: 'Behavioral' }
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white overflow-hidden">
      {}
      <div className="relative">
        {}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl" />
        </div>
        
        <div className="relative max-w-6xl mx-auto px-4 pt-20 pb-32">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            {}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-500/10 border border-blue-500/20 mb-8"
            >
              <Sparkles className="w-4 h-4 text-blue-400" />
              <span className="text-sm text-blue-300">AI-Powered Interview Simulator</span>
            </motion.div>

            {}
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-5xl md:text-7xl font-bold mb-6 leading-tight"
            >
              Master Your Next
              <br />
              <span className="bg-gradient-to-r from-blue-400 via-purple-400 to-blue-400 bg-clip-text text-transparent">
                Technical Interview
              </span>
            </motion.h1>

            {}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-xl text-slate-400 max-w-2xl mx-auto mb-12"
            >
              Practice with an AI interviewer that adapts to your level, asks probing follow-ups, 
              and provides honest, actionable feedback like a real interviewer.
            </motion.p>

            {}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="flex flex-col sm:flex-row gap-4 justify-center"
            >
              <Link to={createPageUrl('Interview')}>
                <Button 
                  size="lg"
                  className="h-14 px-8 text-lg bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 shadow-lg shadow-blue-500/25"
                >
                  <Play className="w-5 h-5 mr-2" />
                  Start Interview
                </Button>
              </Link>
              
              <Link to={createPageUrl('History')}>
                <Button 
                  variant="outline"
                  size="lg"
                  className="h-14 px-8 text-lg border-slate-700 text-slate-300 hover:bg-slate-800"
                >
                  View History
                  <ChevronRight className="w-5 h-5 ml-2" />
                </Button>
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </div>

      {}
      <div className="relative py-24 border-t border-slate-800">
        <div className="max-w-6xl mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Why Practice With Us?
            </h2>
            <p className="text-slate-400 max-w-2xl mx-auto">
              Our AI interviewer simulates real interview conditions with adaptive difficulty and honest feedback
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className="bg-slate-900/50 border-slate-800 h-full hover:border-slate-700 transition-colors">
                    <CardContent className="p-6">
                      <div className={cn(
                        "w-12 h-12 rounded-xl flex items-center justify-center mb-4 bg-gradient-to-br",
                        feature.color
                      )}>
                        <Icon className="w-6 h-6 text-white" />
                      </div>
                      <h3 className="text-lg font-semibold text-white mb-2">{feature.title}</h3>
                      <p className="text-slate-400 text-sm">{feature.description}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>

      {}
      <div className="relative py-24 border-t border-slate-800 bg-slate-900/30">
        <div className="max-w-6xl mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-16">
            {}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <h3 className="text-2xl font-bold mb-6 flex items-center gap-2">
                <Zap className="w-6 h-6 text-blue-400" />
                Supported Roles
              </h3>
              <div className="space-y-3">
                {roles.map((role) => {
                  const Icon = role.icon;
                  return (
                    <div 
                      key={role.label}
                      className="flex items-center gap-3 p-3 rounded-xl bg-slate-800/50 border border-slate-700"
                    >
                      <div className="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center">
                        <Icon className="w-4 h-4 text-blue-400" />
                      </div>
                      <span className="text-slate-300">{role.label}</span>
                    </div>
                  );
                })}
              </div>
            </motion.div>

            {}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <h3 className="text-2xl font-bold mb-6 flex items-center gap-2">
                <Shield className="w-6 h-6 text-purple-400" />
                Interview Types
              </h3>
              <div className="space-y-3">
                {interviewTypes.map((type) => {
                  const Icon = type.icon;
                  return (
                    <div 
                      key={type.label}
                      className="flex items-center gap-3 p-3 rounded-xl bg-slate-800/50 border border-slate-700"
                    >
                      <div className="w-8 h-8 rounded-lg bg-purple-500/20 flex items-center justify-center">
                        <Icon className="w-4 h-4 text-purple-400" />
                      </div>
                      <span className="text-slate-300">{type.label}</span>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {}
      <div className="relative py-24 border-t border-slate-800">
        <div className="max-w-4xl mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4">How It Works</h2>
            <p className="text-slate-400">Three simple steps to ace your next interview</p>
          </motion.div>

          <div className="relative">
            {}
            <div className="absolute top-24 left-1/2 w-full max-w-2xl -translate-x-1/2 h-0.5 bg-gradient-to-r from-transparent via-slate-700 to-transparent hidden md:block" />
            
            <div className="grid md:grid-cols-3 gap-8">
              {[
                { step: 1, title: 'Choose Your Setup', desc: 'Select role, experience level, and interview type' },
                { step: 2, title: 'Practice Interview', desc: 'Answer questions from our adaptive AI interviewer' },
                { step: 3, title: 'Get Feedback', desc: 'Receive detailed evaluation and improvement tips' }
              ].map((item, index) => (
                <motion.div
                  key={item.step}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.15 }}
                  className="text-center"
                >
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-2xl font-bold mx-auto mb-4 shadow-lg shadow-blue-500/25">
                    {item.step}
                  </div>
                  <h3 className="text-xl font-semibold mb-2">{item.title}</h3>
                  <p className="text-slate-400">{item.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {}
      <div className="relative py-24 border-t border-slate-800">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Ready to Practice?
            </h2>
            <p className="text-slate-400 mb-8 max-w-xl mx-auto">
              Start your mock interview now and get feedback that actually helps you improve.
            </p>
            <Link to={createPageUrl('Interview')}>
              <Button 
                size="lg"
                className="h-14 px-12 text-lg bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 shadow-lg shadow-blue-500/25"
              >
                <Play className="w-5 h-5 mr-2" />
                Start Free Interview
              </Button>
            </Link>
          </motion.div>
        </div>
      </div>

      {}
      <footer className="border-t border-slate-800 py-8">
        <div className="max-w-6xl mx-auto px-4 text-center text-slate-500 text-sm">
          <p>Built with AI-powered interview simulation technology</p>
        </div>
      </footer>
    </div>
  );
}