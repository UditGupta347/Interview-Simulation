import React, { useState } from 'react';
import { db } from '@/api/dbClient';
import { useQuery } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../utils';
import { format } from 'date-fns';
import {
  History, Clock, Target, Trophy, TrendingUp,
  ChevronRight, Code2, Layout, Server, Layers, Brain,
  Users, Binary, Building2, MessageSquare, Filter,
  Search, Calendar, ArrowUpDown
} from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

const roleIcons = {
  software_engineer: Code2,
  frontend: Layout,
  backend: Server,
  fullstack: Layers,
  data_ml: Brain
};

const roleLabels = {
  software_engineer: 'Software Engineer',
  frontend: 'Frontend',
  backend: 'Backend',
  fullstack: 'Full Stack',
  data_ml: 'Data/ML'
};

const typeIcons = {
  hr: Users,
  technical: Code2,
  dsa: Binary,
  system_design: Building2,
  behavioral: MessageSquare,
  mixed: Layers
};

const typeLabels = {
  hr: 'HR',
  technical: 'Technical',
  dsa: 'DSA',
  system_design: 'System Design',
  behavioral: 'Behavioral',
  mixed: 'Mixed'
};

const verdictConfig = {
  strong_hire: { label: 'Strong Hire', color: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' },
  hire: { label: 'Hire', color: 'bg-blue-500/20 text-blue-400 border-blue-500/30' },
  borderline: { label: 'Borderline', color: 'bg-amber-500/20 text-amber-400 border-amber-500/30' },
  no_hire: { label: 'No Hire', color: 'bg-red-500/20 text-red-400 border-red-500/30' }
};

export default function HistoryPage() {
  const [filters, setFilters] = useState({
    role: 'all',
    type: 'all',
    status: 'all'
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOrder, setSortOrder] = useState('newest');

  
  const { data: sessions = [], isLoading } = useQuery({
    queryKey: ['interview-sessions'],
    queryFn: () => db.entities.InterviewSession.list('-created_date', 100)
  });

  
  const { data: evaluations = [] } = useQuery({
    queryKey: ['evaluations'],
    queryFn: () => db.entities.InterviewEvaluation.list()
  });

  
  const evaluationMap = evaluations.reduce((acc, ev) => {
    acc[ev.session_id] = ev;
    return acc;
  }, {});

  
  const filteredSessions = sessions
    .filter(session => {
      if (filters.role !== 'all' && session.role !== filters.role) return false;
      if (filters.type !== 'all' && session.interview_type !== filters.type) return false;
      if (filters.status !== 'all' && session.status !== filters.status) return false;
      if (searchQuery) {
        const search = searchQuery.toLowerCase();
        return (
          session.candidate_name?.toLowerCase().includes(search) ||
          roleLabels[session.role]?.toLowerCase().includes(search) ||
          typeLabels[session.interview_type]?.toLowerCase().includes(search)
        );
      }
      return true;
    })
    .sort((a, b) => {
      if (sortOrder === 'newest') {
        return new Date(b.created_date).getTime() - new Date(a.created_date).getTime();
      } else if (sortOrder === 'oldest') {
        return new Date(a.created_date).getTime() - new Date(b.created_date).getTime();
      } else if (sortOrder === 'score') {
        const scoreA = evaluationMap[a.id]?.overall_score || 0;
        const scoreB = evaluationMap[b.id]?.overall_score || 0;
        return scoreB - scoreA;
      }
      return 0;
    });

  
  const stats = {
    total: sessions.length,
    completed: sessions.filter(s => s.status === 'completed').length,
    avgScore: evaluations.length > 0
      ? Math.round(evaluations.reduce((sum, e) => sum + (e.overall_score || 0), 0) / evaluations.length)
      : 0,
    bestScore: evaluations.length > 0
      ? Math.max(...evaluations.map(e => e.overall_score || 0))
      : 0
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-3">
              <History className="w-8 h-8 text-blue-400" />
              Interview History
            </h1>
            <p className="text-slate-400 mt-1">Track your progress and review past interviews</p>
          </div>

          <Link to={createPageUrl('Interview')}>
            <Button className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700">
              New Interview
              <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </Link>
        </div>

        {}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card className="bg-slate-900/50 border-slate-800">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center">
                  <Target className="w-5 h-5 text-blue-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.total}</p>
                  <p className="text-sm text-slate-400">Total Sessions</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-slate-900/50 border-slate-800">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center">
                  <Trophy className="w-5 h-5 text-emerald-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.completed}</p>
                  <p className="text-sm text-slate-400">Completed</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-slate-900/50 border-slate-800">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-purple-500/20 flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-purple-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.avgScore}</p>
                  <p className="text-sm text-slate-400">Avg Score</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-slate-900/50 border-slate-800">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center">
                  <Trophy className="w-5 h-5 text-amber-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.bestScore}</p>
                  <p className="text-sm text-slate-400">Best Score</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {}
        <Card className="bg-slate-900/50 border-slate-800 mb-6">
          <CardContent className="p-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                  placeholder="Search interviews..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 bg-slate-800 border-slate-700 text-white"
                />
              </div>

              <div className="flex gap-2 flex-wrap">
                <Select value={filters.role} onValueChange={(v) => setFilters(f => ({ ...f, role: v }))}>
                  <SelectTrigger className="w-[130px] bg-slate-800 border-slate-700">
                    <SelectValue placeholder="Role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Roles</SelectItem>
                    {Object.entries(roleLabels).map(([key, label]) => (
                      <SelectItem key={key} value={key}>{label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={filters.type} onValueChange={(v) => setFilters(f => ({ ...f, type: v }))}>
                  <SelectTrigger className="w-[140px] bg-slate-800 border-slate-700">
                    <SelectValue placeholder="Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    {Object.entries(typeLabels).map(([key, label]) => (
                      <SelectItem key={key} value={key}>{label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={sortOrder} onValueChange={setSortOrder}>
                  <SelectTrigger className="w-[120px] bg-slate-800 border-slate-700">
                    <ArrowUpDown className="w-4 h-4 mr-2" />
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="newest">Newest</SelectItem>
                    <SelectItem value="oldest">Oldest</SelectItem>
                    <SelectItem value="score">Score</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {}
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-24 bg-slate-800/50 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : filteredSessions.length === 0 ? (
          <Card className="bg-slate-900/50 border-slate-800">
            <CardContent className="p-12 text-center">
              <History className="w-12 h-12 text-slate-600 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-slate-300 mb-2">No interviews found</h3>
              <p className="text-slate-500 mb-6">Start your first interview to see your history here</p>
              <Link to={createPageUrl('Interview')}>
                <Button className="bg-blue-500 hover:bg-blue-600">
                  Start Interview
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <AnimatePresence>
            <div className="space-y-4">
              {filteredSessions.map((session, index) => {
                const RoleIcon = roleIcons[session.role] || Code2;
                const TypeIcon = typeIcons[session.interview_type] || MessageSquare;
                const evaluation = evaluationMap[session.id];
                const verdict = evaluation ? verdictConfig[evaluation.overall_verdict] : null;

                return (
                  <motion.div
                    key={session.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <Card className="bg-slate-900/50 border-slate-800 hover:border-slate-700 transition-all duration-300">
                      <CardContent className="p-5">
                        <div className="flex flex-col md:flex-row md:items-center gap-4">
                          <div className="flex items-center gap-4 flex-1">
                            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center flex-shrink-0">
                              <RoleIcon className="w-6 h-6 text-white" />
                            </div>

                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <h3 className="font-semibold text-white">
                                  {roleLabels[session.role]} Interview
                                </h3>
                                <Badge variant="outline" className="border-slate-700 text-slate-400">
                                  <TypeIcon className="w-3 h-3 mr-1" />
                                  {typeLabels[session.interview_type]}
                                </Badge>
                                {session.status === 'in_progress' && (
                                  <Badge className="bg-amber-500/20 text-amber-400 border-amber-500/30">
                                    In Progress
                                  </Badge>
                                )}
                              </div>

                              <div className="flex items-center gap-4 mt-1 text-sm text-slate-500">
                                <span className="flex items-center gap-1">
                                  <Calendar className="w-3.5 h-3.5" />
                                  {format(new Date(session.created_date), 'MMM d, yyyy')}
                                </span>
                                <span className="flex items-center gap-1">
                                  <Clock className="w-3.5 h-3.5" />
                                  {session.question_count || 0} questions
                                </span>
                                {session.candidate_name && (
                                  <span className="text-slate-400">{session.candidate_name}</span>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-4">
                            {evaluation && (
                              <div className="text-right">
                                <div className="flex items-center gap-3">
                                  <div>
                                    <p className="text-2xl font-bold text-white">{evaluation.overall_score}</p>
                                    <p className="text-xs text-slate-500">Score</p>
                                  </div>
                                  {verdict && (
                                    <Badge className={cn("border", verdict.color)}>
                                      {verdict.label}
                                    </Badge>
                                  )}
                                </div>
                              </div>
                            )}

                            <ChevronRight className="w-5 h-5 text-slate-600" />
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}