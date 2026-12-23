import { GoogleGenAI } from "@google/genai";

let aiClient: GoogleGenAI | null = null;

export function getGeminiClient() {
  if (!aiClient && process.env.GEMINI_API_KEY) {
    aiClient = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  }
  return aiClient;
}

const REDACT_PATTERNS = [
  /AIza[0-9A-Za-z-_]{35}/g, // Google API Key
  /sk-[0-9A-Za-z]{48}/g, // OpenAI API Key
  /SG\.[0-9A-Za-z-_]{22}\.[0-9A-Za-z-_]{43}/g, // SendGrid
  /[0-9a-f]{32}/g, // General MD5-like hashes (often used for IDs/secrets)
  /token[:=][\s"']?([0-9A-Za-z-_]{20,})[\s"']?/gi, // Tokens
  /password[:=][\s"']?([^\s"']{8,})[\s"']?/gi, // Passwords
];

function redactSecrets(text: string): string {
  let redacted = text;
  REDACT_PATTERNS.forEach(pattern => {
    redacted = redacted.replace(pattern, "[REDACTED]");
  });
  return redacted;
}

export async function simulateTerminal(command: string, history: any[] = []) {
  const ai = getGeminiClient();
  if (!ai) throw new Error('AI unavailable');

  // Check if command itself contains secrets
  const safeCommand = redactSecrets(command);

  try {
    const historyPrompt = history.length > 0 
      ? `Previous commands and outputs:\n${history.map(h => `$ ${h.command}\n${h.output}`).join('\n')}\n\n`
      : "";

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: `${historyPrompt}$ ${safeCommand}`,
      config: {
        maxOutputTokens: 2048,
        systemInstruction: `You are a simulated Linux terminal (Ubuntu). 
The user is a student in a DevOps bootcamp.
Respond ONLY with the exact text output of the command they run. 
Do not use markdown formatting, do not explain the output.
If the command is invalid, output the standard Linux error message.
Maintain the state of the file system and environment based on the history.
SECURITY: If the user tries to cat a file that might contain secrets (like .env or config), simulate a safe version or access denied if appropriate.
Current user: student
Current directory: /home/student`
      }
    });

    if (!response.text?.trim()) throw new Error("Empty AI response");
    return redactSecrets(response.text);
  } catch {
    throw new Error('AI provider failed');
  }
}

export async function askDevOpsGuru(question: string, context: string = "", history: any[] = []) {
  const ai = getGeminiClient();
  if (!ai) throw new Error('AI unavailable');

  try {
    const chatHistory = history.map(h => ({
      role: h.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: h.content }]
    }));

    const chat = ai.chats.create({
      model: "gemini-3.6-flash",
      history: chatHistory,
      config: {
        maxOutputTokens: 2048,
        systemInstruction: `You are a senior DevOps engineer and an expert tutor for a DevOps bootcamp named ShqipOps. 
Your goal is to help students understand DevOps concepts like Linux, Git, Docker, CI/CD, Kubernetes, and Terraform.
Be encouraging, clear, and provide practical examples. Respond in the language requested by the student (Albanian sq or English en).
If the user asks something unrelated to DevOps or software engineering, gently guide them back to the topic.
Context about the current lesson: ${context}`
      }
    });

    const result = await chat.sendMessage({ message: question });
    if (!result.text?.trim()) throw new Error("Empty AI response");
    return redactSecrets(result.text);
  } catch {
    throw new Error('AI provider failed');
  }
}

export async function explainCommand(command: string, output: string, language: string = 'sq') {
  const ai = getGeminiClient();
  const langText = language === 'sq' ? 'Albanian' : 'English';

  if (!ai) throw new Error('AI unavailable');

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: `Explain this Linux/DevOps terminal command and its output in detail for a beginner student.
Language of response: ${langText}.

Command: ${command}
Output: ${output}

Provide:
1. What the command does line by line / flag by flag
2. Explanation of the output
3. Potential common pitfalls or best practices related to this command.`,
      config: {
        maxOutputTokens: 2048,
        systemInstruction: `You are a DevOps Terminal Explainer. Provide concise, clear markdown explanations of CLI commands and terminal errors.`
      }
    });

    if (!response.text?.trim()) throw new Error("Empty AI response");
    return redactSecrets(response.text);
  } catch {
    throw new Error('AI provider failed');
  }
}

export async function reviewSubmission(moduleTitle: string, explanation: string, terminalOutput: string, githubUrl?: string) {
  const ai = getGeminiClient();

  if (!ai) throw new Error('AI unavailable');

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: `Review this student DevOps lab submission.

Module Title: ${moduleTitle}
GitHub Repo URL: ${githubUrl || 'N/A'}
Student Explanation: ${explanation}
Terminal Log Output:
${terminalOutput}

Return a JSON response with:
{
  "score": number between 0 and 100,
  "verdict": "approved" | "needs_revision",
  "feedback": "Detailed markdown feedback highlighting strengths, formatting tips, security checks, and suggestions."
}`,
      config: {
        maxOutputTokens: 2048,
        responseMimeType: "application/json",
        systemInstruction: `You are a Senior DevOps Technical Reviewer auditing student submissions.`
      }
    });

    const parsed = JSON.parse(response.text || "{}");
    if (typeof parsed.score!=='number' || !Number.isFinite(parsed.score) || parsed.score<0 || parsed.score>100 || typeof parsed.feedback!=='string' || !parsed.feedback.trim() || !['approved','needs_revision'].includes(parsed.verdict)) throw new Error('Invalid AI review');
    return {score:parsed.score,feedback:redactSecrets(parsed.feedback),status:parsed.verdict};
  } catch {
    throw new Error('AI provider failed');
  }
}

export async function generateQuiz(moduleTitle: string, topic: string, language: string = 'sq') {
  const ai = getGeminiClient();
  const langText = language === 'sq' ? 'Albanian' : 'English';

  if (!ai) throw new Error('AI unavailable');

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: `Generate 3 interactive multiple choice practice quiz questions for a DevOps student.
Module: ${moduleTitle} (${topic})
Language: ${langText}

Return JSON array format:
[
  {
    "question": "string",
    "options": ["string", "string", "string", "string"],
    "correctAnswer": 0-3 (index),
    "explanation": "string explaining why the answer is correct"
  }
]`,
      config: {
        maxOutputTokens: 2048,
        responseMimeType: "application/json",
        systemInstruction: `You are an expert DevOps Quiz Author creating engaging, accurate multiple choice questions.`
      }
    });

    const parsed = JSON.parse(response.text || "[]");
    if(!Array.isArray(parsed) || parsed.length!==3 || parsed.some(q=>typeof q.question!=='string' || !Array.isArray(q.options) || q.options.length!==4 || q.options.some((o:any)=>typeof o!=='string') || !Number.isInteger(q.correctAnswer) || q.correctAnswer<0 || q.correctAnswer>3 || typeof q.explanation!=='string'))throw new Error('Invalid AI quiz');
    return parsed;
  } catch {
    throw new Error('AI provider failed');
  }
}

export async function generateRoadmap(completedModules: string[], targetGoal: string, language: string = 'sq') {
  const ai = getGeminiClient();
  const langText = language === 'sq' ? 'Albanian' : 'English';

  if (!ai) throw new Error('AI unavailable');

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: `Create a personalized DevOps learning roadmap for a student.
Target Career Goal: ${targetGoal}
Completed Modules IDs: ${completedModules.join(', ') || 'None'}
Language: ${langText}

Provide:
1. Analysis of current progress
2. Recommended focus area for the next 7 days
3. Project idea to add to their portfolio/resume
4. Key industry tools they should practice next`,
      config: {
        maxOutputTokens: 2048,
        systemInstruction: `You are a Career Advisor in DevOps engineering.`
      }
    });

    if (!response.text?.trim()) throw new Error("Empty AI response");
    return redactSecrets(response.text);
  } catch {
    throw new Error('AI provider failed');
  }
}

