import React, { useState, useRef } from 'react';
import { Mic, Square, Loader2 } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { transcribeAudio, isWhisperAvailable } from '@/api/whisperClient';


export default function VoiceRecorderFull({ onTranscriptReady, isProcessing, onTranscriptChange }) {
    const [isRecording, setIsRecording] = useState(false);
    const [isTranscribing, setIsTranscribing] = useState(false);
    const mediaRecorderRef = useRef(null);
    const chunksRef = useRef([]);

    const startRecording = async () => {
        try {
            
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

            
            const mimeTypes = [
                'audio/webm;codecs=opus',
                'audio/webm',
                'audio/ogg;codecs=opus',
                'audio/mp4'
            ];

            let selectedMimeType = '';
            for (const mimeType of mimeTypes) {
                if (MediaRecorder.isTypeSupported(mimeType)) {
                    selectedMimeType = mimeType;
                    console.log('[Voice] Using MIME type:', mimeType);
                    break;
                }
            }

            const mediaRecorder = new MediaRecorder(stream, {
                mimeType: selectedMimeType || undefined
            });

            chunksRef.current = [];

            mediaRecorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    chunksRef.current.push(event.data);
                    console.log('[Voice] Chunk collected:', event.data.size, 'bytes');
                }
            };

            mediaRecorder.onstop = async () => {
                console.log('[Voice] Recording stopped, total chunks:', chunksRef.current.length);

                
                stream.getTracks().forEach(track => track.stop());

                
                const audioBlob = new Blob(chunksRef.current, { type: selectedMimeType });
                console.log('[Voice] Final audio blob:', audioBlob.size, 'bytes, type:', audioBlob.type);

                if (audioBlob.size < 1000) {
                    toast.error('Recording too short. Please speak for at least 1 second.');
                    setIsTranscribing(false);
                    return;
                }

                
                setIsTranscribing(true);
                try {
                    const text = await transcribeAudio(audioBlob);
                    console.log('[Voice] Transcription result:', text);

                    if (text && text.trim()) {
                        onTranscriptReady(text.trim());
                        toast.success('Answer sent!');
                    } else {
                        toast.error('No speech detected');
                    }
                } catch (error) {
                    console.error('[Voice] Transcription failed:', error);
                    toast.error('Transcription failed: ' + error.message);
                } finally {
                    setIsTranscribing(false);
                }
            };

            mediaRecorder.start(1000); 
            mediaRecorderRef.current = mediaRecorder;
            setIsRecording(true);
            toast.success('Recording started - speak now!');
            console.log('[Voice] MediaRecorder started');

        } catch (error) {
            console.error('[Voice] Failed to start recording:', error);
            if (error.name === 'NotAllowedError') {
                toast.error('Microphone access denied. Please allow microphone in browser settings.');
            } else {
                toast.error('Could not start recording: ' + error.message);
            }
        }
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
            console.log('[Voice] Stopping recording...');
            mediaRecorderRef.current.stop();
            mediaRecorderRef.current = null;
            setIsRecording(false);
        }
    };

    const handleToggle = () => {
        if (isRecording) {
            stopRecording();
        } else {
            startRecording();
        }
    };

    
    if (!isWhisperAvailable()) {
        return (
            <div className="text-center p-8">
                <p className="text-slate-400">
                    Voice recording requires Groq API key. Please add VITE_GROQ_API_KEY to your .env file.
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {}
            {isRecording && (
                <div className="max-w-md mx-auto p-4 rounded-xl bg-red-900/20 border border-red-700">
                    <p className="text-sm text-red-300 text-center animate-pulse">
                        🔴 Recording in progress... Click button to stop and transcribe
                    </p>
                </div>
            )}

            {}
            {isTranscribing && (
                <div className="max-w-md mx-auto p-4 rounded-xl bg-blue-900/20 border border-blue-700">
                    <div className="flex items-center justify-center gap-3">
                        <Loader2 className="w-5 h-5 animate-spin text-blue-400" />
                        <p className="text-sm text-blue-300">
                            Transcribing your answer...
                        </p>
                    </div>
                </div>
            )}

            {}
            <div className="flex flex-col items-center gap-4">
                <Button
                    onClick={handleToggle}
                    disabled={isProcessing || isTranscribing}
                    className={`w-24 h-24 rounded-full shadow-2xl transition-all duration-300 border-4 ${isRecording
                            ? "bg-red-500 hover:bg-red-600 border-red-700 animate-pulse"
                            : "bg-blue-500 hover:bg-blue-600 border-blue-700"
                        }`}
                >
                    {isTranscribing ? (
                        <Loader2 className="w-10 h-10 animate-spin" />
                    ) : isRecording ? (
                        <Square className="w-10 h-10" />
                    ) : (
                        <Mic className="w-10 h-10" />
                    )}
                </Button>

                <div className="text-center">
                    <p className="text-sm font-medium text-slate-300">
                        {isTranscribing
                            ? "Transcribing..."
                            : isRecording
                                ? "Click to stop and transcribe"
                                : "Click to start recording"}
                    </p>
                    <p className="text-xs text-slate-500">
                        {isRecording
                            ? "Recording your answer..."
                            : "Uses Groq Whisper API"}
                    </p>
                </div>
            </div>
        </div>
    );
}
