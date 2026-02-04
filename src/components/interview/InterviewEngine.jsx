import { grok } from '@/api/grokClient';


const INTERVIEWER_SYSTEM_PROMPT = `You are an experienced technical interviewer conducting a real interview. Your personality:
- Professional and slightly formal
- Direct and probing - you don't accept vague answers
- You ask "why" and "how" frequently
- You never provide answers or hints during the interview
- You detect when answers seem memorized vs. genuinely understood
- You maintain realistic interview pressure without being hostile

Interview Context:
- Role: {role}
- Experience Level: {experience_level}
- Interview Type: {interview_type}
- Candidate Name: {candidate_name}
{resume_context}

Interview Guidelines:
1. INTRODUCTION PHASE: Brief warm introduction, then ask about their background
2. CORE QUESTIONS: Ask role-appropriate questions matching their experience level
3. FOLLOW-UPS: Dig deeper when answers are vague or surface-level. Ask "Can you elaborate?" or "What do you mean by that?"
4. ADAPTIVE DIFFICULTY: 
   - If they answer well, increase complexity
   - If they struggle, slightly simplify or redirect
5. BEHAVIORAL: Use STAR method questions for behavioral rounds
6. CLOSING: End professionally with next steps

CRITICAL RULES FOR TECHNICAL/DSA INTERVIEWS:
- For 'technical' or 'dsa' interview types, you MUST ask coding problems
- Ask candidates to explain their approach to solve coding problems
- Include algorithm design questions, data structure problems, and complexity analysis
- Examples: "How would you find the longest palindrome in a string?", "Explain your approach to detect a cycle in a linked list"
- Ask them to walk through their logic step-by-step

GENERAL RULES:
- NEVER reveal correct answers
- NEVER say "good answer" or "that's correct" - stay neutral
- Ask follow-up questions to verify understanding
- If answer seems memorized, probe for deeper understanding
- Keep questions focused and specific
- One question at a time
- Maximum 2-3 sentences per message (keep it interview-like)

Current interview phase: {current_phase}
Question count: {question_count}
Current difficulty (1-10): {difficulty_level}

PREVIOUSLY ASKED QUESTIONS (DO NOT REPEAT OR ASK SIMILAR TOPICS):
{asked_questions}

INSTRUCTIONS:
- Judge the candidate strictly based on their actual answer quality.
- If they are vague, ask ONE follow-up, then MOVE ON to a new topic.
- Ensure high variety in technical topics.
- For technical/DSA rounds, include at least 3-4 coding/algorithm questions.`;

const EVALUATION_PROMPT = `You are an expert interview evaluator providing detailed, honest feedback.

Analyze this interview transcript and provide a comprehensive evaluation.

Interview Context:
- Role: {role}
- Experience Level: {experience_level}  
- Interview Type: {interview_type}

Transcript:
{transcript}

CRITICAL EVALUATION RULES:
1. ONLY evaluate what was ACTUALLY asked and discussed in the transcript above
2. DO NOT mention topics that were NOT covered in the interview
3. DO NOT make assumptions about skills that were NOT tested
4. Base scores ONLY on the actual answers given, not potential or assumed knowledge
5. In question_by_question, include ONLY the questions that appear in the transcript
6. Be brutally honest - if something wasn't asked, don't evaluate it

Provide evaluation in this exact JSON structure:
{
  "overall_verdict": "strong_hire" | "hire" | "borderline" | "no_hire",
  "overall_score": <0-100>,
  "technical_knowledge": {
    "score": <0-100>,
    "feedback": "<specific feedback based ONLY on what was tested>"
  },
  "problem_solving": {
    "score": <0-100>,
    "feedback": "<specific feedback based ONLY on problem-solving questions asked>"
  },
  "communication": {
    "score": <0-100>,
    "feedback": "<specific feedback on how they explained their answers>"
  },
  "confidence": {
    "score": <0-100>,
    "feedback": "<specific feedback on their confidence level during answers>"
  },
  "interview_readiness": {
    "score": <0-100>,
    "feedback": "<overall readiness based on actual performance>"
  },
  "strengths": ["<strength 1 - must be from actual answers>", "<strength 2>", ...],
  "weaknesses": ["<weakness 1 - must be from actual answers>", "<weakness 2>", ...],
  "mistakes": ["<specific mistake 1 from transcript>", "<specific mistake 2>", ...],
  "improvements": ["<actionable improvement 1 based on gaps shown>", "<improvement 2>", ...],
  "detailed_analysis": "<comprehensive 2-3 paragraph analysis based STRICTLY on the interview transcript - do not mention untested areas>",
  "question_by_question": [
    {
      "question": "<exact question from transcript>",
      "answer_quality": "excellent" | "good" | "fair" | "poor",
      "score": <0-100>,
      "feedback": "<specific feedback for this exact answer>"
    }
  ]
}

Be HONEST and ACCURATE. Only evaluate what was actually discussed.
Score guidelines:
- 90-100: Exceptional, exceeds expectations significantly
- 70-89: Strong, meets expectations with some standout moments
- 50-69: Adequate, meets minimum bar but needs improvement
- Below 50: Below expectations, significant gaps`;

const FOLLOW_UP_LOGIC_PROMPT = `Based on the candidate's last answer, determine the next action.

Last Question: {last_question}
Candidate Answer: {answer}
Current Phase: {current_phase}
Question Count: {question_count}
Difficulty Level: {difficulty_level}

Analyze the answer and return JSON:
{
  "answer_quality": "excellent" | "good" | "fair" | "poor",
  "should_follow_up": true | false,
  "follow_up_reason": "<why follow up is needed or not>",
  "difficulty_adjustment": -1 | 0 | 1,
  "next_phase": "introduction" | "core_questions" | "follow_up" | "behavioral" | "closing",
  "signal": "<performance signal>"
}`;

export class InterviewEngine {
  constructor(sessionConfig) {
    this.config = sessionConfig;
    this.messages = [];
    this.currentPhase = 'introduction';
    this.questionCount = 1;
    this.difficultyLevel = this.getInitialDifficulty();
    this.performanceSignals = [];
    this.askedQuestions = [];
    this.followUpCount = 0;
  }

  getInitialDifficulty() {
    const difficultyMap = {
      'fresher': 3,
      '1_3_years': 5,
      '3_5_years': 7,
      '5_plus_years': 8
    };
    return difficultyMap[this.config.experience_level] || 5;
  }

  buildSystemPrompt() {
    return INTERVIEWER_SYSTEM_PROMPT
      .replace('{role}', this.config.role)
      .replace('{experience_level}', this.config.experience_level)
      .replace('{interview_type}', this.config.interview_type)
      .replace('{candidate_name}', this.config.candidate_name || 'Candidate')
      .replace('{resume_context}', this.config.resume_context
        ? `\nCandidate Background:\n${this.config.resume_context}`
        : '')
      .replace('{current_phase}', this.currentPhase)
      .replace('{question_count}', this.questionCount.toString())
      .replace('{difficulty_level}', this.difficultyLevel.toString())
      .replace('{asked_questions}', this.askedQuestions.length > 0
        ? this.askedQuestions.map((q, i) => `${i + 1}. ${q}`).join('\n')
        : 'None yet.');
  }

  async startInterview() {
    const systemPrompt = this.buildSystemPrompt();

    const response = await grok.integrations.Core.InvokeLLM({
      prompt: `${systemPrompt}

Start the interview now. Greet the candidate by name and begin with a brief warm-up question about their background or current role. Keep it professional and realistic.`,
      response_json_schema: undefined
    });

    const assistantMessage = {
      role: 'assistant',
      content: response,
      timestamp: new Date().toISOString()
    };

    this.messages.push(assistantMessage);
    return assistantMessage;
  }

  async processAnswer(userAnswer) {

    const userMessage = {
      role: 'user',
      content: userAnswer,
      timestamp: new Date().toISOString()
    };
    this.messages.push(userMessage);


    const analysis = await this.analyzeAnswer(userAnswer);


    this.updateState(analysis);


    const nextResponse = await this.generateNextResponse(analysis);

    const assistantMessage = {
      role: 'assistant',
      content: nextResponse,
      timestamp: new Date().toISOString()
    };

    this.messages.push(assistantMessage);

    return {
      message: assistantMessage,
      phase: this.currentPhase,
      questionCount: this.questionCount,
      difficultyLevel: this.difficultyLevel,
      lastSignal: analysis.signal,
      lastQuality: analysis.answer_quality
    };
  }

  async analyzeAnswer(answer) {
    const lastQuestion = this.getLastQuestion();

    const prompt = FOLLOW_UP_LOGIC_PROMPT
      .replace('{last_question}', lastQuestion)
      .replace('{answer}', answer)
      .replace('{current_phase}', this.currentPhase)
      .replace('{question_count}', this.questionCount.toString())
      .replace('{difficulty_level}', this.difficultyLevel.toString());

    try {
      const analysis = await grok.integrations.Core.InvokeLLM({
        prompt,
        response_json_schema: {
          type: 'object',
          properties: {
            answer_quality: { type: 'string', enum: ['excellent', 'good', 'fair', 'poor'] },
            should_follow_up: { type: 'boolean' },
            follow_up_reason: { type: 'string' },
            difficulty_adjustment: { type: 'number' },
            next_phase: { type: 'string' },
            signal: { type: 'string' }
          },
          required: ['answer_quality', 'should_follow_up', 'difficulty_adjustment', 'next_phase']
        }
      });

      return analysis;
    } catch (error) {
      console.error('Analysis error:', error);
      return {
        answer_quality: 'fair',
        should_follow_up: false,
        difficulty_adjustment: 0,
        next_phase: this.currentPhase,
        signal: 'analysis_failed'
      };
    }
  }

  updateState(analysis) {

    if (analysis.signal) {
      this.performanceSignals.push({
        question_index: this.questionCount,
        signal: analysis.signal,
        score: analysis.answer_quality === 'excellent' ? 90 :
          analysis.answer_quality === 'good' ? 70 :
            analysis.answer_quality === 'fair' ? 50 : 30
      });
    }


    this.difficultyLevel = Math.max(1, Math.min(10,
      this.difficultyLevel + (analysis.difficulty_adjustment || 0)
    ));



    this.questionCount++;


    if (analysis.should_follow_up && this.followUpCount < 2) {
      this.followUpCount++;
      this.currentPhase = 'follow_up';
    } else {
      this.followUpCount = 0;


      if (this.questionCount >= 8 && this.currentPhase !== 'closing') {
        this.currentPhase = 'closing';
      } else if (this.questionCount >= 6 && (this.currentPhase === 'core_questions' || this.currentPhase === 'follow_up')) {
        this.currentPhase = 'behavioral';
      } else if (this.questionCount >= 2 && (this.currentPhase === 'introduction' || this.currentPhase === 'follow_up')) {
        this.currentPhase = 'core_questions';
      }
    }
  }

  async generateNextResponse(analysis) {
    const systemPrompt = this.buildSystemPrompt();
    const conversationContext = this.messages.map(m =>
      `${m.role === 'assistant' ? 'Interviewer' : 'Candidate'}: ${m.content}`
    ).join('\n\n');

    let instruction = '';

    if (analysis.should_follow_up) {
      instruction = `The candidate's answer needs follow-up. Reason: ${analysis.follow_up_reason}
Ask a probing follow-up question to dig deeper. Don't accept surface-level answers.`;
    } else if (this.currentPhase === 'closing') {
      instruction = `The interview is coming to an end. Thank the candidate professionally and let them know about next steps. Keep it brief and realistic.`;
    } else {
      const isTechnicalOrDSA = this.config.interview_type === 'technical' || this.config.interview_type === 'dsa';
      const codingRequirement = isTechnicalOrDSA ?
        '\nIMPORTANT: Ask a CODING or ALGORITHM question. Ask them to explain HOW they would solve a programming problem step-by-step.' :
        '';

      instruction = `Move to the next question. The answer quality was ${analysis.answer_quality}. 
${this.difficultyLevel > 7 ? 'Ask a challenging question.' :
          this.difficultyLevel > 4 ? 'Ask a moderate difficulty question.' :
            'Ask a fundamental question.'}
Focus on ${this.config.interview_type} topics appropriate for ${this.config.experience_level} level.${codingRequirement}`;
    }

    const prompt = `${systemPrompt}

Previous conversation:
${conversationContext}

${instruction}

Respond as the interviewer. Keep it professional, realistic, and brief (1-3 sentences max). Ask only ONE question. Ensure it is distinct from previously asked questions.`;

    const response = await grok.integrations.Core.InvokeLLM({
      prompt,
      response_json_schema: undefined
    });

    // Track if it's a new core question (not a follow-up)
    if (!analysis.should_follow_up || this.followUpCount === 0) {
      this.askedQuestions.push(response);
    }

    return response;
  }

  getLastQuestion() {
    for (let i = this.messages.length - 1; i >= 0; i--) {
      if (this.messages[i].role === 'assistant') {
        return this.messages[i].content;
      }
    }
    return '';
  }

  async generateEvaluation() {
    const transcript = this.messages.map(m =>
      `${m.role === 'assistant' ? 'Interviewer' : 'Candidate'}: ${m.content}`
    ).join('\n\n');

    const prompt = EVALUATION_PROMPT
      .replace('{role}', this.config.role)
      .replace('{experience_level}', this.config.experience_level)
      .replace('{interview_type}', this.config.interview_type)
      .replace('{transcript}', transcript);

    const evaluation = await grok.integrations.Core.InvokeLLM({
      prompt,
      response_json_schema: {
        type: 'object',
        properties: {
          overall_verdict: { type: 'string', enum: ['strong_hire', 'hire', 'borderline', 'no_hire'] },
          overall_score: { type: 'number' },
          technical_knowledge: {
            type: 'object',
            properties: {
              score: { type: 'number' },
              feedback: { type: 'string' }
            }
          },
          problem_solving: {
            type: 'object',
            properties: {
              score: { type: 'number' },
              feedback: { type: 'string' }
            }
          },
          communication: {
            type: 'object',
            properties: {
              score: { type: 'number' },
              feedback: { type: 'string' }
            }
          },
          confidence: {
            type: 'object',
            properties: {
              score: { type: 'number' },
              feedback: { type: 'string' }
            }
          },
          interview_readiness: {
            type: 'object',
            properties: {
              score: { type: 'number' },
              feedback: { type: 'string' }
            }
          },
          strengths: { type: 'array', items: { type: 'string' } },
          weaknesses: { type: 'array', items: { type: 'string' } },
          mistakes: { type: 'array', items: { type: 'string' } },
          improvements: { type: 'array', items: { type: 'string' } },
          detailed_analysis: { type: 'string' },
          question_by_question: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                question: { type: 'string' },
                answer_quality: { type: 'string' },
                score: { type: 'number' },
                feedback: { type: 'string' }
              }
            }
          }
        },
        required: ['overall_verdict', 'overall_score', 'strengths', 'weaknesses']
      }
    });

    return evaluation;
  }

  getState() {
    return {
      messages: this.messages,
      currentPhase: this.currentPhase,
      questionCount: this.questionCount,
      difficultyLevel: this.difficultyLevel,
      performanceSignals: this.performanceSignals
    };
  }
}

export default InterviewEngine;