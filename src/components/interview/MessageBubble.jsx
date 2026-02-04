import React from 'react';
import { motion } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import { Bot, User, Copy, Check } from 'lucide-react';
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export default function MessageBubble({ message, isLast }) {
  const [copied, setCopied] = React.useState(false);
  const isInterviewer = message.role === 'assistant' || message.role === 'interviewer';

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    toast.success('Copied to clipboard');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={cn(
        "flex gap-3 group",
        isInterviewer ? "justify-start" : "justify-end"
      )}
    >
      {isInterviewer && (
        <div className="flex-shrink-0 w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
          <Bot className="w-5 h-5 text-white" />
        </div>
      )}
      
      <div className={cn(
        "relative max-w-[80%] rounded-2xl px-4 py-3 shadow-lg",
        isInterviewer 
          ? "bg-slate-800 text-slate-100 rounded-tl-md" 
          : "bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-tr-md"
      )}>
        {isInterviewer ? (
          <ReactMarkdown 
          className="prose prose-sm prose-invert max-w-none [&>*:first-child]:mt-0 [&>*:last-child]:mb-0"
          components={{
            code: ({ inline, className, children }) => {
              const match = /language-(\w+)/.exec(className || '');
              return inline ? (
                  <code className="px-1.5 py-0.5 rounded bg-slate-700 text-blue-300 text-xs font-mono">
                    {children}
                  </code>
                ) : (
                  <pre className="bg-slate-900 rounded-lg p-3 overflow-x-auto my-2">
                    <code className={cn("text-xs", className)}>{children}</code>
                  </pre>
                );
              },
              p: ({ children }) => <p className="leading-relaxed">{children}</p>,
              ul: ({ children }) => <ul className="list-disc ml-4 space-y-1">{children}</ul>,
              ol: ({ children }) => <ol className="list-decimal ml-4 space-y-1">{children}</ol>,
              li: ({ children }) => <li className="leading-relaxed">{children}</li>,
              strong: ({ children }) => <strong className="font-semibold text-blue-300">{children}</strong>,
            }}
          >
            {message.content}
          </ReactMarkdown>
        ) : (
          <p className="leading-relaxed whitespace-pre-wrap">{message.content}</p>
        )}
        
        {/* Typing indicator for streaming */}
        {isLast && isInterviewer && message.isStreaming && (
          <div className="flex gap-1 mt-2">
            <span className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
            <span className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
            <span className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
          </div>
        )}

        {}
        <button
          onClick={handleCopy}
          className={cn(
            "absolute -bottom-8 opacity-0 group-hover:opacity-100 transition-opacity",
            "p-1.5 rounded-lg bg-slate-700 hover:bg-slate-600",
            isInterviewer ? "left-0" : "right-0"
          )}
        >
          {copied ? (
            <Check className="w-3.5 h-3.5 text-emerald-400" />
          ) : (
            <Copy className="w-3.5 h-3.5 text-slate-400" />
          )}
        </button>

        {}
        {message.timestamp && (
          <span className={cn(
            "text-[10px] mt-2 block opacity-60",
            isInterviewer ? "text-slate-400" : "text-blue-100"
          )}>
            {new Date(message.timestamp).toLocaleTimeString([], { 
              hour: '2-digit', 
              minute: '2-digit' 
            })}
          </span>
        )}
      </div>

      {!isInterviewer && (
        <div className="flex-shrink-0 w-9 h-9 rounded-xl bg-gradient-to-br from-slate-600 to-slate-700 flex items-center justify-center">
          <User className="w-5 h-5 text-slate-300" />
        </div>
      )}
    </motion.div>
  );
}