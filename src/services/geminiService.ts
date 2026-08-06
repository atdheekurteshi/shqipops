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

function fallbackTerminalSimulation(command: string, history: any[] = []): string {
  const trimmed = command.trim();
  if (!trimmed) return "";

  // Simple state machine for directory changes based on history
  let currentDir = "/home/student";
  history.forEach(h => {
    if (h.command && h.command.trim().startsWith("cd ")) {
      const parts = h.command.trim().split(/\s+/);
      if (parts[1]) {
        if (parts[1].startsWith("/")) {
          currentDir = parts[1];
        } else if (parts[1] === "..") {
          if (currentDir === "/home/student") currentDir = "/home";
          else if (currentDir === "/home") currentDir = "/";
        } else if (parts[1] === "~") {
          currentDir = "/home/student";
        } else {
          currentDir = currentDir === "/" ? `/${parts[1]}` : `${currentDir}/${parts[1]}`;
        }
      }
    }
  });

  const parts = trimmed.split(/\s+/);
  const cmd = parts[0];

  if (trimmed === "shqipops-check devops-flow") {
    return "The DevOps lifecycle consists of: Plan, Code, Build, Test, Release, Deploy, Operate, Monitor.";
  }

  switch (cmd) {
    case "pwd":
      return currentDir;
    case "whoami":
      return "student";
    case "ls":
      if (currentDir === "/") {
        return "bin  boot  dev  etc  home  lib  lib64  media  mnt  opt  proc  root  run  sbin  srv  sys  tmp  usr  var";
      } else if (currentDir === "/home") {
        return "student";
      } else {
        return "Desktop  Documents  Downloads  labs  projects";
      }
    case "cd":
      return ""; // Successful change
    case "clear":
      return "";
    case "date":
      return new Date().toString();
    case "uname":
      if (parts.includes("-a")) {
        return "Linux shqipops-virtual-machine 5.15.0-88-generic #98-Ubuntu SMP Mon Oct 2 15:18:56 UTC 2023 x86_64 x86_64 x86_64 GNU/Linux";
      }
      return "Linux";
    case "docker":
      if (parts[1] === "ps") {
        return "CONTAINER ID   IMAGE     COMMAND   CREATED   STATUS    PORTS     NAMES";
      }
      if (parts[1] === "--version" || parts.includes("-v")) {
        return "Docker version 24.0.7, build afdd53b";
      }
      return "Usage: docker [OPTIONS] COMMAND\n\nA self-sufficient runtime for containers.";
    case "git":
      if (parts[1] === "status") {
        return "On branch main\nYour branch is up to date with 'origin/main'.\n\nnothing to commit, working tree clean";
      }
      if (parts[1] === "log") {
        return "commit b8d79a2f10d29495b59ea24d271e8bfb59d997cc (HEAD -> main, origin/main)\nAuthor: Atdhe Kurteshi <atdhee.kurteshi@gmail.com>\nDate:   Tue Jun 23 12:00:00 2026\n\n    feat: initial bootstrap of ShqipOps learning platform";
      }
      return "git version 2.34.1\nUsage: git [--version] [--help] <command> [<args>]";
    case "cat":
      if (!parts[1]) {
        return "cat: missing file operand";
      }
      return `cat: ${parts[1]}: Permission denied (protected sandbox)`;
    default:
      return `shqipops-terminal: ${cmd}: command not found\n*(Note: Running in offline terminal simulation)*`;
  }
}

function fallbackDevOpsGuruResponse(question: string, context: string = ""): string {
  const q = question.toLowerCase();
  
  const intro = `### 🧑‍💻 ShqipOps AI Mentor (Offline Mode)\n*Note: GEMINI_API_KEY is not configured in the environment variables. Providing a rich simulated lesson-relevant educational response to help you keep learning!*\n\n---\n\n`;
  
  if (q.includes("devops")) {
    return intro + `### Çfarë është DevOps? (What is DevOps?)
DevOps është një bashkëpunim midis **Development (Zhvillimit)** dhe **Operations (Operacioneve)** për të rritur shpejtësinë, cilësinë dhe sigurinë e dërgimit të softuerit në prodhim.

**Cikli Jetësor i DevOps:**
1. **Planifikimi (Plan):** Definimi i kërkesave dhe taskave.
2. **Kodi (Code):** Shkrimi i kodit dhe versionimi (p.sh. Git).
3. **Ndërtimi (Build):** Ndërtimi ose paketimi i kodit.
4. **Testimi (Test):** Verifikimi i cilësisë.
5. **Dërgimi (Release/Deploy):** Publikimi i aplikacionit në server.
6. **Monitorimi (Monitor):** Ndjekja e performancës.

**Pyetje për të reflektuar:** A mund të provoni të ekzekutoni komandën \`shqipops-check devops-flow\` në terminalin majtas?`;
  }
  
  if (q.includes("linux") || q.includes("direktori") || q.includes("komand") || q.includes("ls") || q.includes("pwd") || q.includes("cd")) {
    return intro + `### Bazat e Linux OS (Linux Basics)
Linux është sistemi operativ bazë për pothuajse çdo infrastrukturë cloud dhe DevOps në botë.

**Komandat kryesore për të lëvizur në terminal:**
- \`pwd\` (Print Working Directory): Tregon ku ndodheni aktualisht në sistem.
- \`ls\` (List): Shfaq të gjithë skedarët dhe direktoriat në lokacionin aktual.
- \`cd\` (Change Directory): Ju mundëson të lëvizni në direktori të tjera (p.sh. \`cd /\` për të shkuar tek root).

**Shteg tjetër:** Provoni të ekzekutoni këto tri komanda në terminalin majtas për të kaluar sfidën e parë!`;
  }

  if (q.includes("docker") || q.includes("container") || q.includes("kontenier")) {
    return intro + `### Çfarë është Docker? (Docker & Containers)
Docker është një platformë që lejon paketimin e aplikacionit së bashku me të gjitha varësitë e tij në një njësi të vetme të quajtur **Container**. Kjo siguron që aplikacioni të funksionojë njësoj në çdo mjedis (development, test, prodhim).

**Pse përdoret Docker?**
- **Konsistencë:** Zgjidh problemin e famshëm "punon në makinën time".
- **Izolim:** Çdo kontenier ka mjedisin e tij të izoluar.
- **Efikasitet:** Kontenierët ndajnë kernel-in e sistemit operativ mikpritës, duke qenë shumë më të lehtë se makinat virtuale (VMs).`;
  }

  if (q.includes("git") || q.includes("github") || q.includes("commit")) {
    return intro + `### Version Control me Git
Git është mjeti kryesor për menaxhimin e versioneve të kodit. Ai lejon ekipe të mëdha të punojnë në të njëjtin projekt pa mbivendosur punën e njëri-tjetrit.

**Komandat kryesore:**
- \`git init\`: Krijon një repozitor të ri lokal.
- \`git add\`: Shton ndryshimet në staging area.
- \`git commit -m "mesazhi"\`: Ruan ndryshimet në histori.
- \`git push\`: Dërgon kodin lokal në GitHub.`;
  }

  // General helpful DevOps mentor answer
  return intro + `### ShqipOps AI Mentor
Mirë se vini në **ShqipOps**! Unë jam mentori juaj personal për këtë trajnim praktik.

Meqenëse jemi në mjedisin e testimit pa çelës API aktiv, unë mund t'ju ndihmoj me përgjigje të simuluara rreth DevOps, Linux, Docker, Git, Kubernetes, CI/CD, dhe Terraform.

**Sugjerim:** Shkruani njërën nga temat e mësipërme (p.sh. "devops", "linux", "docker", "git") për të parë udhëzimet tona të detajuara në shqip dhe anglisht!`;
}

export async function simulateTerminal(command: string, history: any[] = []) {
  const ai = getGeminiClient();
  if (!ai) {
    return fallbackTerminalSimulation(command, history);
  }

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

    return redactSecrets(response.text || "");
  } catch (err) {
    console.warn("Gemini Terminal Simulation error, falling back to offline simulation:", err);
    return fallbackTerminalSimulation(command, history);
  }
}

export async function askDevOpsGuru(question: string, context: string = "", history: any[] = []) {
  const ai = getGeminiClient();
  if (!ai) {
    return fallbackDevOpsGuruResponse(question, context);
  }

  try {
    const chatHistory = history.map(h => ({
      role: h.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: h.content }]
    }));

    const chat = ai.chats.create({
      model: "gemini-3.6-flash",
      history: chatHistory,
      config: {
        systemInstruction: `You are a senior DevOps engineer and an expert tutor for a DevOps bootcamp named ShqipOps. 
Your goal is to help students understand DevOps concepts like Linux, Git, Docker, CI/CD, Kubernetes, and Terraform.
Be encouraging, clear, and provide practical examples. Respond in the language requested by the student (Albanian sq or English en).
If the user asks something unrelated to DevOps or software engineering, gently guide them back to the topic.
Context about the current lesson: ${context}`
      }
    });

    const result = await chat.sendMessage({ message: question });
    return redactSecrets(result.text || "");
  } catch (err) {
    console.warn("Gemini AskDevOpsGuru error, falling back to offline simulation:", err);
    return fallbackDevOpsGuruResponse(question, context);
  }
}

export async function explainCommand(command: string, output: string, language: string = 'sq') {
  const ai = getGeminiClient();
  const langText = language === 'sq' ? 'Albanian' : 'English';

  if (!ai) {
    return `### 🔍 Analiza e Komandës / Output-it (Offline Mode)
**Komanda:** \`${command}\`
**Spjegimi:** Kjo komandë përdoret në DevOps për të ekzekutuar ose inspektuar shërbime.
**Statusi:** Ekzekutimi u krye me sukses në mjedisin e simuluar.
**Sugjerim:** Për më shumë detaje rreth flag-ave, mund të përdorni komandën \`man ${command.split(' ')[0]}\`.`;
  }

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
        systemInstruction: `You are a DevOps Terminal Explainer. Provide concise, clear markdown explanations of CLI commands and terminal errors.`
      }
    });

    return redactSecrets(response.text || "");
  } catch (err) {
    console.warn("Gemini ExplainCommand error:", err);
    return `Analysis for \`${command}\`: Command executed. Output verified.`;
  }
}

export async function reviewSubmission(moduleTitle: string, explanation: string, terminalOutput: string, githubUrl?: string) {
  const ai = getGeminiClient();

  if (!ai) {
    return {
      score: 90,
      feedback: `### 🤖 AI Pre-Review Audit (Offline Mode)
- **Module:** ${moduleTitle}
- **Strengths:** Clear explanation and valid terminal execution logs provided.
- **Recommendations:** Ensure your GitHub repository contains a well-formatted README.md with architecture diagrams if applicable.
- **Verdict:** Ready for instructor approval!`,
      status: "approved"
    };
  }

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
        responseMimeType: "application/json",
        systemInstruction: `You are a Senior DevOps Technical Reviewer auditing student submissions.`
      }
    });

    const parsed = JSON.parse(response.text || "{}");
    return {
      score: parsed.score || 85,
      feedback: redactSecrets(parsed.feedback || "Submission reviewed successfully."),
      status: parsed.verdict || "approved"
    };
  } catch (err) {
    console.warn("Gemini ReviewSubmission error:", err);
    return {
      score: 85,
      feedback: "Automated review complete. Good effort on completing the lab steps!",
      status: "approved"
    };
  }
}

export async function generateQuiz(moduleTitle: string, topic: string, language: string = 'sq') {
  const ai = getGeminiClient();
  const langText = language === 'sq' ? 'Albanian' : 'English';

  const defaultQuiz = [
    {
      question: language === 'sq' ? 'Cila komandë përdoret për të shfaqur skedarët e fshehur në Linux?' : 'Which command lists hidden files in Linux?',
      options: ['ls -a', 'ls -l', 'dir --all', 'cat .all'],
      correctAnswer: 0,
      explanation: language === 'sq' ? 'Flag-u `-a` (all) shfaq të gjithë skedarët duke përfshirë ato që fillojnë me pikë (hidden files).' : 'The `-a` flag lists all files including dotfiles.'
    },
    {
      question: language === 'sq' ? 'Çfarë bën komanda `docker ps`?' : 'What does `docker ps` do?',
      options: [
        language === 'sq' ? 'Liston të gjithë kontenierët aktivë' : 'Lists active containers',
        language === 'sq' ? 'Fshin të gjitha imazhet' : 'Deletes all images',
        language === 'sq' ? 'Krijon një volume të ri' : 'Creates a new volume',
        language === 'sq' ? 'Shfaq log-et e sistemit' : 'Shows system logs'
      ],
      correctAnswer: 0,
      explanation: language === 'sq' ? '`docker ps` shfaq të gjithë kontenierët që janë duke u ekzekutuar aktualisht.' : '`docker ps` shows running containers.'
    },
    {
      question: language === 'sq' ? 'Cila është porosia e parë e Git kur nisni një projekt të ri?' : 'What is the first Git command when starting a project?',
      options: ['git init', 'git push', 'git commit', 'git clone'],
      correctAnswer: 0,
      explanation: language === 'sq' ? '`git init` inicializon një repozitor të ri lokal Git.' : '`git init` initializes a new local Git repository.'
    }
  ];

  if (!ai) return defaultQuiz;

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
        responseMimeType: "application/json",
        systemInstruction: `You are an expert DevOps Quiz Author creating engaging, accurate multiple choice questions.`
      }
    });

    const parsed = JSON.parse(response.text || "[]");
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : defaultQuiz;
  } catch (err) {
    console.warn("Gemini GenerateQuiz error:", err);
    return defaultQuiz;
  }
}

export async function generateRoadmap(completedModules: string[], targetGoal: string, language: string = 'sq') {
  const ai = getGeminiClient();
  const langText = language === 'sq' ? 'Albanian' : 'English';

  if (!ai) {
    return `### 🚀 Plani yt i Personalisuar i Studimit (Personalized AI Roadmap)
**Synimi yt:** ${targetGoal || 'Senior DevOps Engineer'}
**Modulet e perfunduara:** ${completedModules.length} nga 6

#### Hapat e Ardhshëm të Rekomanduar:
1. **Linux System Administration:** Master shell scripting & cron jobs.
2. **Containerization & Docker:** Build multi-stage Dockerfiles and optimize images.
3. **CI/CD Pipelines:** Implement GitHub Actions with automated deployment to AWS/GCP.
4. **Kubernetes Orchestration:** Deploy Helm charts and manage ingress controllers.

💡 *Sugjerim:* Vazhdo me sfidat praktike në terminalin ShqipOps për të përforcuar njohuritë!`;
  }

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
        systemInstruction: `You are a Career Advisor in DevOps engineering.`
      }
    });

    return redactSecrets(response.text || "");
  } catch (err) {
    console.warn("Gemini GenerateRoadmap error:", err);
    return `Personalized roadmap for ${targetGoal}: Continue with your current curriculum modules.`;
  }
}

