import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Send, Mic, MicOff, StopCircle, Loader2,
  AlertCircle, CheckCircle2, X, MessageSquare, Volume2, Plus, Zap
} from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import MessageBubble from './MessageBubble';
import InterviewTimer from './InterviewTimer';
import ProgressIndicator from './ProgressIndicator';
import VoiceRecorder from './VoiceRecorderFull';
import VoicePlayer from './VoicePlayer';

export default function InterviewChat({
  messages,
  onSendMessage,
  onEndInterview,
  isLoading,
  sessionConfig,
  currentPhase,
  questionCount,
  difficultyLevel,
  lastSignal,
  lastQuality
}) {
  const [input, setInput] = useState('');
  const [showEndConfirm, setShowEndConfirm] = useState(false);
  const [showModeSwitch, setShowModeSwitch] = useState(false);
  const [currentMode, setCurrentMode] = useState(sessionConfig?.interview_mode || 'chat');
  const [liveTranscript, setLiveTranscript] = useState('');

  useEffect(() => {
    if (liveTranscript) {
      console.log('[InterviewChat] Live transcript update:', liveTranscript);
    }
  }, [liveTranscript]);
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);
  const lastMessageRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 150) + 'px';
    }
  }, [input]);

  const handleSubmit = (e) => {
    e?.preventDefault();
    if (input.trim() && !isLoading) {
      onSendMessage(input.trim());
      setInput('');
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const roleLabels = {
    software_engineer: 'Software Engineer',
    frontend: 'Frontend Developer',
    backend: 'Backend Developer',
    fullstack: 'Full Stack Developer',
    data_ml: 'Data/ML Engineer'
  };

  const typeLabels = {
    hr: 'HR Round',
    technical: 'Technical',
    dsa: 'DSA',
    system_design: 'System Design',
    behavioral: 'Behavioral',
    mixed: 'Mixed'
  };

  
  useEffect(() => {
    if (messages.length > 0) {
      const lastMsg = messages[messages.length - 1];
      if (lastMsg.role === 'assistant' && lastMsg !== lastMessageRef.current) {
        lastMessageRef.current = lastMsg;
      }
    }
  }, [messages]);

  const handleModeSwitch = () => {
    setCurrentMode(currentMode === 'chat' ? 'voice' : 'chat');
    setShowModeSwitch(false);
  };

  const handleVoiceTranscriptReady = (text) => {
    onSendMessage(text);
  };

  return (
    <div className="flex flex-col h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      {}
      <div className="flex-shrink-0 border-b border-slate-800 bg-slate-900/80 backdrop-blur-xl">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-semibold text-white">
                {typeLabels[sessionConfig?.interview_type]} Interview
              </h2>
              <div className="flex items-center gap-2">
                <p className="text-sm text-slate-400">
                  {roleLabels[sessionConfig?.role]} • {sessionConfig?.experience_level?.replace(/_/g, ' ')}
                </p>
                {currentMode === 'voice' && (
                  <span className="px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-400 text-xs font-medium flex items-center gap-1">
                    <Mic className="w-3 h-3" />
                    Voice
                  </span>
                )}
              </div>
            </div>
            <div className="flex items-center gap-3">
              <InterviewTimer
                isActive={true}
                onTimeUpdate={(time) => console.log('[Timer] Tick:', time)}
              />

              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowModeSwitch(true)}
                className="border-slate-700 text-slate-400 hover:bg-slate-800 hover:text-slate-300"
              >
                {currentMode === 'voice' ? (
                  <>
                    <MessageSquare className="w-4 h-4 mr-2" />
                    Switch to Chat
                  </>
                ) : (
                  <>
                    <Mic className="w-4 h-4 mr-2" />
                    Switch to Voice
                  </>
                )}
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowEndConfirm(true)}
                className="border-red-500/30 text-red-400 hover:bg-red-500/10 hover:text-red-300"
              >
                <StopCircle className="w-4 h-4 mr-2" />
                End
              </Button>
            </div>
          </div>

          <ProgressIndicator
            currentPhase={currentPhase}
            questionCount={questionCount}
            difficultyLevel={difficultyLevel}
          />
        </div>
      </div>

      {}
      {}

      {}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
          <AnimatePresence>
            {messages.map((message, index) => (
              <div key={index}>
                <MessageBubble
                  message={message}
                  isLast={index === messages.length - 1}
                />
                {}
                {currentMode === 'voice' &&
                  message.role === 'assistant' &&
                  index === messages.length - 1 &&
                  !isLoading && (
                    <div className="flex justify-start mt-2 ml-12">
                      <VoicePlayer
                        text={message.content}
                        autoPlay={true}
                      />
                    </div>
                  )}

              </div>
            ))}
          </AnimatePresence>

          {}
          {liveTranscript && currentMode === 'voice' && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex justify-end pr-4"
            >
              <div className="max-w-[85%]">
                <div className="bg-slate-700/50 border border-slate-600 text-white rounded-2xl rounded-br-md px-5 py-4 shadow-xl backdrop-blur-md">
                  <div className="flex items-center gap-2 mb-2 text-blue-400">
                    <Mic className="w-4 h-4 animate-pulse" />
                    <span className="text-xs font-semibold uppercase tracking-wider">Live Transcription</span>
                  </div>
                  <p className="text-lg leading-relaxed text-slate-100 italic">"{liveTranscript}..."</p>
                  <div className="flex items-center gap-2 mt-3">
                    <div className="w-2 h-2 bg-red-500 rounded-full animate-ping" />
                    <span className="text-xs text-slate-400 font-medium">Picking up your voice...</span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {isLoading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex items-center gap-3"
            >
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
                <Loader2 className="w-5 h-5 text-white animate-spin" />
              </div>
              <div className="bg-slate-800 rounded-2xl rounded-tl-md px-4 py-3">
                <div className="flex gap-1">
                  <span className="w-2 h-2 bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-2 h-2 bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-2 h-2 bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            </motion.div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {}
      <div className="flex-shrink-0 border-t border-slate-800 bg-slate-900/80 backdrop-blur-xl">
        <div className="max-w-4xl mx-auto px-4 py-4">

          {currentMode === 'chat' ? (
            <>
              <form onSubmit={handleSubmit} className="relative">
                <Textarea
                  ref={textareaRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Type your answer..."
                  disabled={isLoading}
                  className={cn(
                    "w-full min-h-[56px] max-h-[150px] pr-24 resize-none",
                    "bg-slate-800 border-slate-700 rounded-xl",
                    "text-white placeholder:text-slate-500",
                    "focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500",
                    "transition-all duration-200"
                  )}
                  rows={1}
                />

                <div className="absolute right-2 bottom-2 flex items-center gap-2">
                  <Button
                    type="submit"
                    disabled={!input.trim() || isLoading}
                    size="icon"
                    className={cn(
                      "h-10 w-10 rounded-lg transition-all duration-200",
                      input.trim() && !isLoading
                        ? "bg-blue-500 hover:bg-blue-600 text-white"
                        : "bg-slate-700 text-slate-500"
                    )}
                  >
                    {isLoading ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <Send className="w-5 h-5" />
                    )}
                  </Button>
                </div>
              </form>

              <p className="text-xs text-slate-500 mt-2 text-center">
                Press Enter to send • Shift + Enter for new line
              </p>
            </>
          ) : (
            <VoiceRecorder
              onTranscriptReady={handleVoiceTranscriptReady}
              isProcessing={isLoading}
              onTranscriptChange={setLiveTranscript}
            />
          )}
        </div>
      </div>

      {}
      <AnimatePresence>
        {showEndConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={() => setShowEndConfirm(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-slate-900 border border-slate-700 rounded-2xl p-6 max-w-md w-full"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-xl bg-amber-500/20 flex items-center justify-center">
                  <AlertCircle className="w-6 h-6 text-amber-400" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-white">End Interview?</h3>
                  <p className="text-sm text-slate-400">You've answered {questionCount} questions</p>
                </div>
              </div>

              <p className="text-slate-300 mb-6">
                Are you sure you want to end this interview? You'll receive your evaluation and feedback.
              </p>

              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={() => setShowEndConfirm(false)}
                  className="flex-1 border-slate-700 text-slate-300 hover:bg-slate-800"
                >
                  Continue Interview
                </Button>
                <Button
                  onClick={onEndInterview}
                  className="flex-1 bg-blue-500 hover:bg-blue-600 text-white"
                >
                  <CheckCircle2 className="w-4 h-4 mr-2" />
                  Get Feedback
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {}
      <AnimatePresence>
        {showModeSwitch && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={() => setShowModeSwitch(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-slate-900 border border-slate-700 rounded-2xl p-6 max-w-md w-full"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-xl bg-purple-500/20 flex items-center justify-center">
                  {currentMode === 'chat' ? (
                    <Mic className="w-6 h-6 text-purple-400" />
                  ) : (
                    <MessageSquare className="w-6 h-6 text-blue-400" />
                  )}
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-white">
                    Switch to {currentMode === 'chat' ? 'Voice' : 'Chat'} Mode?
                  </h3>
                  <p className="text-sm text-slate-400">
                    {currentMode === 'chat'
                      ? 'Speak your answers naturally'
                      : 'Type your answers'}
                  </p>
                </div>
              </div>

              <p className="text-slate-300 mb-6">
                {currentMode === 'chat'
                  ? 'The AI will speak questions and you can respond by voice. Make sure your microphone is enabled.'
                  : 'Switch back to typing your answers. You can change modes anytime during the interview.'}
              </p>

              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={() => setShowModeSwitch(false)}
                  className="flex-1 border-slate-700 text-slate-300 hover:bg-slate-800"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleModeSwitch}
                  className={cn(
                    "flex-1 text-white",
                    currentMode === 'chat'
                      ? "bg-purple-500 hover:bg-purple-600"
                      : "bg-blue-500 hover:bg-blue-600"
                  )}
                >
                  {currentMode === 'chat' ? (
                    <>
                      <Mic className="w-4 h-4 mr-2" />
                      Enable Voice
                    </>
                  ) : (
                    <>
                      <MessageSquare className="w-4 h-4 mr-2" />
                      Enable Chat
                    </>
                  )}
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}