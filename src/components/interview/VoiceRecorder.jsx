import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Mic, MicOff, Send, Square, Loader2, AlertCircle, Sparkles, Plus } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { AudioRecorder } from '@/services/mediaRecorderService';
import { transcribeAudio, isWhisperAvailable, getErrorMessage } from '@/api/whisperClient';

export default function VoiceRecorder({ onTranscriptReady, isProcessing, onTranscriptChange }) {
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [audioLevel, setAudioLevel] = useState(0);
  const [recordingMode, setRecordingMode] = useState('whisper'); 
  const [isToggling, setIsToggling] = useState(false);
  const [isStopping, setIsStopping] = useState(false);

  const audioRecorderRef = useRef(null);
  const pendingChunksRef = useRef(0);
  const transcriptPartsRef = useRef([]);
  const isStoppingRef = useRef(false); 
  const errorCountRef = useRef(0); 
  const lastErrorTimeRef = useRef(0); 

  
  useEffect(() => {
    const whisperAvailable = isWhisperAvailable();
    const browserSpeechAvailable = !!(window.SpeechRecognition || window.webkitSpeechRecognition);

    
    
    if (browserSpeechAvailable) {
      setRecordingMode('browser');
      console.log('[Voice] Using browser speech recognition for best compatibility');
    } else if (whisperAvailable && AudioRecorder.isSupported()) {
      setRecordingMode('whisper');
      console.log('[Voice] Using Groq Whisper API mode');
    } else {
      toast.error('Voice recording not supported in this browser.');
    }
  }, []);

  
  const handleAudioChunk = async (audioBlob) => {
    console.log('[Voice] Chunk received, size:', audioBlob.size, 'isRecording:', isRecording, 'isStopping:', isStoppingRef.current);

    
    if (isStoppingRef.current) {
      console.log('[Voice] Ignoring chunk - recording is stopping');
      return;
    }

    if (audioBlob.size < 1000) {
      console.log('[Voice] Chunk too small, skipping');
      return;
    }

    pendingChunksRef.current += 1;
    setIsTranscribing(true);
    console.log('[Voice] Starting transcription, pending count:', pendingChunksRef.current);

    try {
      const text = await transcribeAudio(audioBlob);
      console.log('[Voice] Transcription result:', text);

      if (text) {
        
        const hallucinations = [
          'thank you.', 'thank you', 'thank u', 'thanks.', 'you',
          'please subscribe', 'subscribe', 'bye.', 'goodbye'
        ];

        const cleanText = text.toLowerCase().trim().replace(/[.,!]/g, '');
        if (hallucinations.includes(cleanText) && audioBlob.size < 30000) {
          console.log('[Voice] Hallucination detected and filtered:', text);
          return;
        }

        // Add to transcript parts
        transcriptPartsRef.current.push(text);
        const fullTranscript = transcriptPartsRef.current.join(' ');
        console.log('[Voice] Added chunk to parts. Parts count:', transcriptPartsRef.current.length);
        console.log('[Voice] Full transcript now:', fullTranscript);

        setTranscript(fullTranscript);
        onTranscriptChange?.(fullTranscript);
      } else {
        // Empty transcription (silence) - this is not an error, just log it
        console.log('[Voice] No speech detected in this chunk');
      }
    } catch (error) {
      console.error('[Voice] Transcription error:', error);

      
      if (error.message.includes('GROQ_API_KEY_MISSING') || error.message.includes('INVALID_API_KEY')) {
        
        const errorMsg = getErrorMessage(error);
        toast.warning(errorMsg);
        isStoppingRef.current = true;
        handleStopRecording();
        setRecordingMode('browser');
      } else if (error.message.includes('RATE_LIMIT_EXCEEDED')) {
        
        toast.error('Rate limit exceeded. Please wait a moment.');
      } else if (error.message.includes('not-allowed') || error.message.includes('NotAllowedError')) {
        
        toast.error('Microphone access denied. Please check permissions.');
        isStoppingRef.current = true;
        handleStopRecording();
      } else if (error.message.includes('could not process file') || error.message.includes('valid media file')) {
        
        
        console.warn('[Voice] Audio format issue with this chunk, continuing...');
      } else {
        
        console.warn('[Voice] Non-critical transcription issue:', error.message);
      }
    } finally {
      pendingChunksRef.current -= 1;
      console.log('[Voice] Transcription complete, pending count:', pendingChunksRef.current);
      if (pendingChunksRef.current === 0) {
        setIsTranscribing(false);
      }
    }
  };

  
  const startWhisperRecording = async () => {
    try {
      audioRecorderRef.current = new AudioRecorder();

      await audioRecorderRef.current.startRecording({
        onChunkReady: handleAudioChunk,
        onAudioLevel: setAudioLevel,
        chunkDuration: 2000, 
      });

      setIsRecording(true);
      setIsPaused(false);
      setIsStopping(false);
      isStoppingRef.current = false; 
      console.log('[Voice] Whisper recording started');
    } catch (error) {
      console.error('[Voice] Failed to start Whisper recording:', error);

      if (error.name === 'NotAllowedError') {
        toast.error('Microphone access denied. Please allow microphone access.');
      } else {
        toast.error('Could not access microphone. Please check permissions.');
      }

      throw error;
    }
  };

  
  const startBrowserRecording = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      toast.error('Speech recognition not supported in this browser.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    let finalTranscript = '';

    recognition.onresult = (event) => {
      let interimText = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcript + ' ';
        } else {
          interimText += transcript;
        }
      }

      const fullText = (finalTranscript + interimText).trim();
      setTranscript(fullText);
      onTranscriptChange?.(fullText);
    };

    recognition.onerror = (event) => {
      console.error('[Voice] Browser speech error:', event.error);
      errorCountRef.current += 1;

      if (event.error === 'not-allowed') {
        toast.error('Microphone access denied.');
        isStoppingRef.current = true;
        handleStopRecording();
      } else if (event.error === 'network') {
        
        if (errorCountRef.current >= 5) {
          console.error('[Voice] Too many network errors, stopping');
          toast.error('Speech recognition unavailable. Please try typing your answer.');
          isStoppingRef.current = true;
          handleStopRecording();
        } else {
          console.warn('[Voice] Network error #' + errorCountRef.current + ', will retry...');
        }
      } else if (event.error === 'no-speech') {
        
        console.log('[Voice] No speech detected, continuing...');
        errorCountRef.current = 0; 
      } else {
        console.warn('[Voice] Other error:', event.error);
      }
    };

    recognition.onstart = () => {
      console.log('[Voice] Recognition started successfully');
      errorCountRef.current = 0; 
    };

    recognition.onend = () => {
      console.log('[Voice] Recognition ended, isStoppingRef:', isStoppingRef.current, 'errors:', errorCountRef.current);

      
      if (isStoppingRef.current || errorCountRef.current >= 5) {
        console.log('[Voice] Not restarting - stopping or too many errors');
        return;
      }

      
      if (audioRecorderRef.current === recognition) {
        const now = Date.now();
        const timeSinceLastError = now - lastErrorTimeRef.current;
        const backoffDelay = errorCountRef.current > 0 ? Math.min(1000 * errorCountRef.current, 3000) : 0;

        if (timeSinceLastError < 500) {
          lastErrorTimeRef.current = now;
        }

        setTimeout(() => {
          if (!isStoppingRef.current && audioRecorderRef.current === recognition) {
            try {
              console.log('[Voice] Restarting recognition after ' + backoffDelay + 'ms delay...');
              recognition.start();
            } catch (e) {
              console.warn('[Voice] Could not restart recognition:', e);
              errorCountRef.current += 1;
            }
          }
        }, backoffDelay);
      } else {
        console.log('[Voice] Not restarting - different instance');
      }
    };

    try {
      recognition.start();
      audioRecorderRef.current = recognition;
      setIsRecording(true);
      setIsPaused(false);
      setIsStopping(false);
      isStoppingRef.current = false; 
      errorCountRef.current = 0; 
      console.log('[Voice] Browser speech recognition started');
    } catch (error) {
      console.error('[Voice] Failed to start browser recognition:', error);
      toast.error('Could not start speech recognition.');
    }
  };

  
  const handleStartRecording = async (options = {}) => {
    const { shouldAppend = false } = options;

    
    if (!shouldAppend) {
      setTranscript('');
      onTranscriptChange?.('');
      transcriptPartsRef.current = [];
    }

    pendingChunksRef.current = 0;

    try {
      if (recordingMode === 'whisper') {
        await startWhisperRecording();
      } else {
        startBrowserRecording();
      }
    } catch (error) {
      console.error('[Voice] Failed to start recording:', error);
      setIsRecording(false);
      setIsStopping(false);
    }
  };

  
  const handleStopRecording = async () => {
    console.log('[Voice] Stopping recording');
    isStoppingRef.current = true; 
    setIsRecording(false);
    setIsPaused(false);
    setIsStopping(true);

    if (audioRecorderRef.current) {
      if (recordingMode === 'whisper') {
        await audioRecorderRef.current.stopRecording();
      } else {
        try {
          audioRecorderRef.current.stop();
        } catch (e) {
          console.warn('[Voice] Error stopping browser recognition:', e);
        }
      }
      audioRecorderRef.current = null;
    }

    setAudioLevel(0);
  };

  
  const handleToggleRecording = async () => {
    if (isToggling) {
      console.log('[Voice] Already toggling, ignoring click');
      return;
    }

    setIsToggling(true);
    console.log('[Voice] Toggle started, isRecording:', isRecording);

    try {
      if (isRecording) {
        
        setIsStopping(true);
        console.log('[Voice] Starting to stop, transcript so far:', transcript);

        
        await handleStopRecording();

        
        console.log('[Voice] Waiting for pending chunks:', pendingChunksRef.current);
        if (pendingChunksRef.current > 0) {
          const maxWait = 50; 
          let waited = 0;
          while (pendingChunksRef.current > 0 && waited < maxWait) {
            await new Promise(resolve => setTimeout(resolve, 100));
            waited++;
          }
          console.log('[Voice] Done waiting, final pending:', pendingChunksRef.current);
        }

        
        await new Promise(resolve => setTimeout(resolve, 200));

        const finalText = transcript.trim();
        console.log('[Voice] Final transcript:', finalText);

        if (finalText) {
          onTranscriptReady(finalText);
          setTranscript('');
          onTranscriptChange?.('');
          transcriptPartsRef.current = [];
          console.log('[Voice] Transcript sent and cleared');
        } else {
          console.log('[Voice] No speech detected');
          toast.error('No speech detected.');
        }

        setIsStopping(false);
        console.log('[Voice] Stop complete');
      } else {
        
        console.log('[Voice] Starting recording');
        await handleStartRecording();
      }
    } catch (error) {
      console.error('[Voice] Error in toggle:', error);
      setIsRecording(false);
      setIsStopping(false);
    } finally {
      setIsToggling(false);
      console.log('[Voice] Toggle complete');
    }
  };

  return (
    <div className="space-y-6">
      {}
      {recordingMode === 'whisper' && (
        <div className="flex items-center justify-center gap-2 text-xs text-purple-400">
          <Sparkles className="w-3 h-3" />
          <span>AI-Powered Transcription (Groq Whisper)</span>
        </div>
      )}

      {}
      {(isRecording && !isPaused) && (
        <div className="flex items-center gap-1.5 justify-center h-8">
          {[...Array(15)].map((_, i) => (
            <motion.div
              key={i}
              className={cn(
                "w-1.5 rounded-full",
                recordingMode === 'whisper' ? "bg-purple-500" : "bg-blue-500"
              )}
              animate={{
                height: [
                  "10%",
                  `${Math.max(20, audioLevel * 100 * (0.4 + Math.random() * 0.6))}%`,
                  "10%"
                ]
              }}
              transition={{
                duration: 0.4,
                repeat: Infinity,
                delay: i * 0.03
              }}
            />
          ))}
        </div>
      )}

      {}
      {transcript && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md mx-auto p-4 rounded-xl bg-slate-800/50 border border-slate-700 backdrop-blur-sm"
        >
          <p className="text-sm text-slate-300 italic text-center line-clamp-3">
            "{transcript}"
          </p>
        </motion.div>
      )}

      {}
      <div className="flex flex-col items-center gap-4">
        <motion.div
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="relative"
        >
          {(isRecording || isStopping) && (
            <div className={cn(
              "absolute inset-0 rounded-full animate-ping",
              isStopping ? "bg-amber-500/20" : "bg-red-500/20"
            )} />
          )}
          <Button
            onClick={handleToggleRecording}
            disabled={isProcessing || isToggling}
            className={cn(
              "w-24 h-24 rounded-full shadow-2xl transition-all duration-300 border-4",
              isRecording
                ? "bg-red-500 hover:bg-red-600 border-red-700 text-white"
                : isStopping
                  ? "bg-amber-500 border-amber-700 text-white cursor-wait"
                  : "bg-gradient-to-br from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 border-indigo-800 text-white"
            )}
          >
            {isStopping ? (
              <Loader2 className="w-10 h-10 animate-spin" />
            ) : isRecording ? (
              <MicOff className="w-10 h-10" />
            ) : (
              <Mic className="w-10 h-10" />
            )}
          </Button>
        </motion.div>

        {}
        <div className="text-center space-y-1">
          {isStopping ? (
            <>
              <p className="text-sm font-semibold text-amber-400">
                Finalizing answer...
              </p>
              <p className="text-xs text-slate-500">
                Getting the last few words
              </p>
            </>
          ) : isRecording ? (
            <>
              <p className="text-sm font-semibold text-red-400 animate-pulse">
                Recording... {isTranscribing && '(transcribing)'}
              </p>
              <p className="text-xs text-slate-500">
                Click the mic again to stop and send
              </p>
            </>
          ) : (
            <>
              <p className="text-sm font-medium text-slate-300">
                {transcript.trim() ? "Answer sent! Click to speak again" : "Click to speak"}
              </p>
              <p className="text-xs text-slate-500">
                I'm listening for your words in real-time
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}