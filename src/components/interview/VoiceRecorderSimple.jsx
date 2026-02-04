import React, { useState, useRef } from 'react';
import { Mic, MicOff } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { toast } from "sonner";


export default function VoiceRecorderSimple({ onTranscriptReady, isProcessing, onTranscriptChange }) {
    const [isRecording, setIsRecording] = useState(false);
    const [transcript, setTranscript] = useState('');
    const recognitionRef = useRef(null);
    const finalTranscriptRef = useRef('');

    const startRecording = () => {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

        if (!SpeechRecognition) {
            toast.error('Speech recognition not supported. Please type your answer.');
            return;
        }

        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        recognition.onresult = (event) => {
            let interim = '';
            let final = '';

            for (let i = 0; i < event.results.length; i++) {
                const transcript = event.results[i][0].transcript;
                if (event.results[i].isFinal) {
                    final += transcript + ' ';
                } else {
                    interim += transcript;
                }
            }

            finalTranscriptRef.current += final;
            const fullText = (finalTranscriptRef.current + interim).trim();
            setTranscript(fullText);
            onTranscriptChange?.(fullText);
        };

        recognition.onerror = (event) => {
            console.error('[Voice] Error:', event.error);

            if (event.error === 'not-allowed') {
                toast.error('Microphone access denied. Please allow microphone in browser settings.');
                stopRecording();
            } else if (event.error === 'network') {
                toast.error('Network error - Speech recognition requires internet. Check your connection or try typing.');
                stopRecording();
            } else if (event.error === 'no-speech') {
                toast.warning('No speech detected. Please speak louder.');
                
            } else if (event.error === 'aborted') {
                console.log('[Voice] Recognition aborted - normal stop');
            } else if (event.error === 'service-not-allowed') {
                toast.error('Speech service blocked. Please enable it in browser settings or try typing.');
                stopRecording();
            } else {
                console.warn('[Voice] Other error:', event.error);
                toast.error(`Speech error (${event.error}). Please try typing instead.`);
            }
        };

        recognition.onstart = () => {
            console.log('[Voice] ✓ Recognition started successfully');
        };

        recognition.onend = () => {
            console.log('[Voice] Recognition ended, still recording:', isRecording);
            
            if (isRecording && recognitionRef.current === recognition) {
                console.log('[Voice] Recognition ended unexpectedly');
                setIsRecording(false);
                recognitionRef.current = null;
            }
        };

        try {
            recognition.start();
            recognitionRef.current = recognition;
            setIsRecording(true);
            finalTranscriptRef.current = '';
            setTranscript('');
            onTranscriptChange?.('');
            toast.success('Recording started - speak now!');
        } catch (error) {
            console.error('[Voice] Start failed:', error);
            toast.error('Could not start recording');
        }
    };

    const stopRecording = () => {
        if (recognitionRef.current) {
            recognitionRef.current.stop();
            recognitionRef.current = null;
        }

        setIsRecording(false);

        const finalText = transcript.trim();
        if (finalText) {
            onTranscriptReady(finalText);
            setTranscript('');
            onTranscriptChange?.('');
            finalTranscriptRef.current = '';
            toast.success('Answer sent!');
        } else {
            toast.error('No speech detected');
        }
    };

    const handleToggle = () => {
        if (isRecording) {
            stopRecording();
        } else {
            startRecording();
        }
    };

    return (
        <div className="space-y-6">
            {}
            {transcript && (
                <div className="max-w-md mx-auto p-4 rounded-xl bg-slate-800/50 border border-slate-700">
                    <p className="text-sm text-slate-300 italic text-center">
                        "{transcript}"
                    </p>
                </div>
            )}

            {}
            <div className="flex flex-col items-center gap-4">
                <Button
                    onClick={handleToggle}
                    disabled={isProcessing}
                    className={`w-24 h-24 rounded-full shadow-2xl transition-all duration-300 border-4 ${isRecording
                        ? "bg-red-500 hover:bg-red-600 border-red-700 animate-pulse"
                        : "bg-blue-500 hover:bg-blue-600 border-blue-700"
                        }`}
                >
                    {isRecording ? <MicOff className="w-10 h-10" /> : <Mic className="w-10 h-10" />}
                </Button>

                <div className="text-center">
                    <p className="text-sm font-medium text-slate-300">
                        {isRecording ? "Click to stop and send" : "Click to speak"}
                    </p>
                    <p className="text-xs text-slate-500">
                        {isRecording ? "Listening..." : "Simple browser speech recognition"}
                    </p>
                </div>
            </div>

            {}
            <div className="max-w-2xl mx-auto mt-8 p-6 bg-slate-800/30 border border-slate-700 rounded-xl">
                <p className="text-sm text-slate-400 mb-3 text-center">
                    💬 Or type your answer here (recommended if voice fails)
                </p>
                <textarea
                    value={transcript}
                    onChange={(e) => {
                        setTranscript(e.target.value);
                        onTranscriptChange?.(e.target.value);
                    }}
                    placeholder="Type your answer here..."
                    className="w-full min-h-[120px] p-4 bg-slate-900/50 border border-slate-600 rounded-lg text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y"
                    disabled={isProcessing || isRecording}
                />
                <div className="flex justify-end mt-3">
                    <Button
                        onClick={() => {
                            const text = transcript.trim();
                            if (text) {
                                onTranscriptReady(text);
                                setTranscript('');
                                onTranscriptChange?.('');
                                toast.success('Answer sent!');
                            } else {
                                toast.error('Please type an answer first');
                            }
                        }}
                        disabled={isProcessing || !transcript.trim()}
                        className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg disabled:opacity-50"
                    >
                        Send Answer
                    </Button>
                </div>
            </div>
        </div>
    );
}
