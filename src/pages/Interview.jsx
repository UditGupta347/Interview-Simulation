import React, { useState, useEffect, useCallback } from 'react';
import { db } from '@/api/dbClient';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from "sonner";

import InterviewSetup from '../components/interview/InterviewSetup';
import InterviewChat from '../components/interview/InterviewChat';
import EvaluationReport from '../components/interview/EvaluationReport';
import { InterviewEngine } from '../components/interview/InterviewEngine';

export default function InterviewPage() {
  const [stage, setStage] = useState('setup'); 
  const [sessionConfig, setSessionConfig] = useState(null);
  const [engine, setEngine] = useState(null);
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [interviewState, setInterviewState] = useState({
    currentPhase: 'introduction',
    questionCount: 0,
    difficultyLevel: 5,
    lastSignal: null,
    lastQuality: null
  });
  const [evaluation, setEvaluation] = useState(null);
  const [sessionId, setSessionId] = useState(null);

  const queryClient = useQueryClient();

  
  const handleStartInterview = async (config) => {
    setSessionConfig(config);
    setIsLoading(true);

    try {
      
      const session = await db.entities.InterviewSession.create({
        ...config,
        status: 'in_progress',
        messages: [],
        current_phase: 'introduction',
        question_count: 0,
        difficulty_level: config.experience_level === 'fresher' ? 3 :
          config.experience_level === '1_3_years' ? 5 :
            config.experience_level === '3_5_years' ? 7 : 8,
        performance_signals: [],
        interview_mode: config.interview_mode || 'chat'
      });

      setSessionId(session.id);
      console.log('[Interview] Session created:', session.id);

      
      const interviewEngine = new InterviewEngine(config);
      setEngine(interviewEngine);
      console.log('[Interview] Engine initialized');

      
      console.log('[Interview] Fetching first message from AI...');
      const firstMessage = await interviewEngine.startInterview();
      console.log('[Interview] Received first message:', firstMessage);

      const interviewUpdate = interviewEngine.getState();
      setMessages([firstMessage]);
      setInterviewState({
        currentPhase: interviewUpdate.currentPhase,
        questionCount: interviewUpdate.questionCount,
        difficultyLevel: interviewUpdate.difficultyLevel,
        lastSignal: null,
        lastQuality: null
      });
      setStage('interview');
      console.log('[Interview] Stage changed to interview');

      
      await db.entities.InterviewSession.update(session.id, {
        messages: [firstMessage]
      });

    } catch (error) {
      console.error('Failed to start interview:', error);
      toast.error(`Error: ${error.message || 'Failed to start interview'}`);
    } finally {
      setIsLoading(false);
    }
  };

  
  const handleSendMessage = async (content) => {
    if (!engine || isLoading) return;

    setIsLoading(true);

    
    const userMessage = {
      role: 'user',
      content,
      timestamp: new Date().toISOString()
    };
    setMessages(prev => [...prev, userMessage]);

    try {
      
      const result = await engine.processAnswer(content);

      
      setMessages(prev => [...prev, result.message]);

      
      setInterviewState({
        currentPhase: result.phase,
        questionCount: result.questionCount,
        difficultyLevel: result.difficultyLevel,
        lastSignal: result.lastSignal,
        lastQuality: result.lastQuality
      });

      
      if (sessionId) {
        await db.entities.InterviewSession.update(sessionId, {
          messages: engine.getState().messages,
          current_phase: result.phase,
          question_count: result.questionCount,
          difficulty_level: result.difficultyLevel,
          performance_signals: engine.getState().performanceSignals
        });
      }

      
      if (result.phase === 'closing' && result.questionCount >= 10) {
        setTimeout(() => {
          handleEndInterview();
        }, 3000);
      }

    } catch (error) {
      console.error('Failed to process answer:', error);
      toast.error('Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  
  const handleEndInterview = async () => {
    if (!engine) return;

    setIsLoading(true);
    toast.loading('Generating your evaluation...');

    try {
      
      const evalResult = await engine.generateEvaluation();
      setEvaluation(evalResult);

      
      if (sessionId) {
        await db.entities.InterviewSession.update(sessionId, {
          status: 'completed'
        });

        await db.entities.InterviewEvaluation.create({
          session_id: sessionId,
          ...evalResult
        });
      }

      toast.dismiss();
      setStage('evaluation');

    } catch (error) {
      console.error('Failed to generate evaluation:', error);
      toast.dismiss();
      toast.error('Failed to generate evaluation. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  
  const handleRetry = () => {
    setMessages([]);
    setEngine(null);
    setEvaluation(null);
    setSessionId(null);
    setInterviewState({
      currentPhase: 'introduction',
      questionCount: 0,
      difficultyLevel: 5,
      lastSignal: null,
      lastQuality: null
    });

    
    handleStartInterview(sessionConfig);
  };

  
  const handleHome = () => {
    setStage('setup');
    setMessages([]);
    setEngine(null);
    setEvaluation(null);
    setSessionConfig(null);
    setSessionId(null);
    setInterviewState({
      currentPhase: 'introduction',
      questionCount: 0,
      difficultyLevel: 5,
      lastSignal: null,
      lastQuality: null
    });
  };

  
  if (stage === 'setup') {
    return <InterviewSetup onStart={handleStartInterview} />;
  }

  if (stage === 'interview') {
    return (
      <InterviewChat
        messages={messages}
        onSendMessage={handleSendMessage}
        onEndInterview={handleEndInterview}
        isLoading={isLoading}
        sessionConfig={sessionConfig}
        currentPhase={interviewState.currentPhase}
        questionCount={interviewState.questionCount}
        difficultyLevel={interviewState.difficultyLevel}
        lastSignal={interviewState.lastSignal}
        lastQuality={interviewState.lastQuality}
      />
    );
  }

  if (stage === 'evaluation') {
    return (
      <EvaluationReport
        evaluation={evaluation}
        onRetry={handleRetry}
        onHome={handleHome}
      />
    );
  }

  return null;
}