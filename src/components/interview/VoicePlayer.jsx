import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Volume2, VolumeX, Loader2 } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function VoicePlayer({ text, autoPlay = true, onComplete = () => { } }) {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const utteranceRef = useRef(null);

  useEffect(() => {
    if (!text || !window.speechSynthesis) return;

    let isEffectMounted = true;

    const speak = () => {
      if (!isEffectMounted) return;

      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(text);

      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      utterance.volume = isMuted ? 0 : 1.0;

      const voices = window.speechSynthesis.getVoices();
      const preferredVoice = voices.find(voice =>
        voice.name.includes('Google') ||
        voice.name.includes('Natural') ||
        voice.name.includes('Enhanced')
      ) || voices.find(voice => voice.lang.startsWith('en')) || voices[0];

      if (preferredVoice) {
        utterance.voice = preferredVoice;
      }

      utterance.onstart = () => {
        if (isEffectMounted) setIsSpeaking(true);
      };

      utterance.onend = () => {
        if (isEffectMounted) {
          setIsSpeaking(false);
          if (onComplete) onComplete();
        }
      };

      utterance.onerror = (event) => {
        console.error('[VoicePlayer] Speech synthesis error:', event);
        if (isEffectMounted) setIsSpeaking(false);
      };

      utteranceRef.current = utterance;

      if (autoPlay && !isMuted) {
        console.log('[VoicePlayer] Speaking:', text.substring(0, 50) + '...');
        window.speechSynthesis.speak(utterance);
      }
    };

    if (window.speechSynthesis.getVoices().length === 0) {
      window.speechSynthesis.onvoiceschanged = () => {
        speak();
        window.speechSynthesis.onvoiceschanged = null;
      };
    } else {
      speak();
    }

    return () => {
      isEffectMounted = false;
      window.speechSynthesis.cancel();
    };
  }, [text, autoPlay, isMuted]);

  const handleToggleMute = () => {
    setIsMuted(!isMuted);
    if (!isMuted) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    } else if (utteranceRef.current) {
      window.speechSynthesis.speak(utteranceRef.current);
    }
  };

  const handlePauseResume = () => {
    if (isPaused) {
      window.speechSynthesis.resume();
      setIsPaused(false);
    } else {
      window.speechSynthesis.pause();
      setIsPaused(true);
    }
  };

  const handleReplay = () => {
    window.speechSynthesis.cancel();
    if (utteranceRef.current && !isMuted) {
      setTimeout(() => {
        window.speechSynthesis.speak(utteranceRef.current);
      }, 100);
    }
  };

  return (
    <div className="flex items-center gap-2">
      {isSpeaking && !isMuted && (
        <motion.div
          className="flex items-center gap-0.5"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          {[...Array(3)].map((_, i) => (
            <motion.div
              key={i}
              className="w-1 bg-blue-500 rounded-full"
              animate={{
                height: ['8px', '16px', '8px']
              }}
              transition={{
                duration: 0.6,
                repeat: Infinity,
                delay: i * 0.1
              }}
            />
          ))}
        </motion.div>
      )}

      <Button
        variant="ghost"
        size="icon"
        onClick={handleToggleMute}
        className={cn(
          "h-8 w-8 rounded-lg transition-colors",
          isMuted ? "text-slate-500 hover:text-slate-400" : "text-blue-400 hover:text-blue-300"
        )}
        title={isMuted ? "Unmute" : "Mute"}
      >
        {isMuted ? (
          <VolumeX className="w-4 h-4" />
        ) : (
          <Volume2 className="w-4 h-4" />
        )}
      </Button>

      {isSpeaking && !isMuted && (
        <span className="text-xs text-blue-400">
          {isPaused ? 'Paused' : 'Speaking...'}
        </span>
      )}
    </div>
  );
}