const { GoogleGenAI } = require("@google/genai");
const { WebSocketServer } = require("ws");

const INTERVIEW_QUESTIONS = {
  "fullstack-developer": "Focus on full-stack development: React, Node.js, databases, system design, REST APIs, authentication, deployment.",
  "frontend-developer": "Focus on frontend development: React, CSS, JavaScript, performance optimization, accessibility, state management, responsive design.",
  "backend-developer": "Focus on backend development: Node.js, Express, databases, API design, authentication, caching, microservices, security.",
  "ai-engineer": "Focus on AI/ML engineering: LLMs, RAG, vector databases, model deployment, prompt engineering, Python ML stack, MLOps.",
  "mobile-developer": "Focus on mobile app development: React Native, iOS, Android, state management, native modules, app store deployment, performance.",
  "devops-engineer": "Focus on DevOps: CI/CD, Docker, Kubernetes, cloud services, monitoring, infrastructure as code, security best practices.",
  "data-scientist": "Focus on data science: SQL, Python, statistics, ML algorithms, data pipelines, visualization, A/B testing.",
  "cybersecurity-engineer": "Focus on cybersecurity: network security, cryptography, OWASP top 10, penetration testing, security protocols, threat modeling.",
};

const MAX_QUESTIONS = 5;

class InterviewSession {
  constructor(ws, role) {
    this.ws = ws;
    this.role = role;
    this.questionCount = 0;
    this.answers = [];
  }

  send(data) {
    if (this.ws.readyState === this.ws.OPEN) {
      this.ws.send(JSON.stringify(data));
    }
  }

  async start() {
    console.log("[Interview] Starting session for role:", this.role);
    const focus = INTERVIEW_QUESTIONS[this.role];
    
    // Debug: Check if key exists
    const key = process.env.GEMINI_KEY;
    console.log("[Interview] DEBUG - GEMINI_KEY exists:", !!key, "Length:", key?.length);
    
    if (!key) {
        throw new Error("GEMINI_KEY is missing from environment variables.");
    }

    try {
        const ai = new GoogleGenAI({ apiKey: key.trim() });
        const response = await ai.models.generateContent({
            model: "gemini-1.5-flash",
            contents: `Generate the FIRST interview question only for a ${this.role.replace("-", " ")} position. ${focus}
Return ONLY the question text, nothing else. Make it challenging but fair.`,
        });
        
        const question = response.text.trim();
        console.log("[Interview] Question generated:", question.substring(0, 50));
        this.questionCount = 1;
        this.send({ type: "question", content: question, questionNumber: 1, total: MAX_QUESTIONS, role: this.role });
    } catch (err) {
        console.error("[Interview] Gemini Error during generateContent:", err);
        throw err; // Re-throw to be caught by the message handler
    }
  }

  async handleAnswer(answer, question) {
    this.answers.push({ questionNumber: this.questionCount, question, answer });

    if (this.questionCount >= MAX_QUESTIONS) {
      const summary = await this.generateSummary();
      this.send(summary);
      return;
    }

    const focus = INTERVIEW_QUESTIONS[this.role];
    const prev = this.answers.map((a) =>
      `Q${a.questionNumber}: ${a.question}\nCandidate: ${a.answer}`
    ).join("\n\n");
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_KEY?.trim() });
    const response = await ai.models.generateContent({
      model: "gemini-1.5-flash",
      contents: `You are interviewing a candidate for a ${this.role.replace("-", " ")}. ${focus}

Previous questions and answers:
${prev}

First, give brief feedback (2-3 sentences) on the candidate's last answer. Then ask the NEXT interview question (question number ${this.questionCount + 1} of ${MAX_QUESTIONS}).

Format:
FEEDBACK: <brief feedback>
QUESTION: <next question>`,
    });
    const text = response.text.trim();
    this.questionCount++;
    this.send({ type: "next-question", feedback: text, questionNumber: this.questionCount, total: MAX_QUESTIONS });
  }

  async generateSummary() {
    const transcript = this.answers.map(
      (a) => `Q${a.questionNumber}: ${a.question}\nA: ${a.answer}`
    ).join("\n\n");
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_KEY?.trim() });
    const response = await ai.models.generateContent({
      model: "gemini-1.5-flash",
      contents: `You conducted an interview for a ${this.role.replace("-", " ")} position. Here is the transcript:\n\n${transcript}\n\nProvide: 1) A brief overall assessment (2-3 sentences). 2) One key strength. 3) One area for improvement. 4) A score out of 10. Format as plain text with clear sections.`,
    });
    return { type: "summary", content: response.text.trim(), answers: this.answers };
  }

  async endEarly() {
    if (this.answers.length > 0) {
      return await this.generateSummary();
    }
    return { type: "summary", content: "Interview ended before any questions were answered.", answers: [] };
  }
}

function setupInterviewWebSocket(server) {
  const wss = new WebSocketServer({ noServer: true });

  server.on('upgrade', (request, socket, head) => {
    if (request.url === '/interview') {
      wss.handleUpgrade(request, socket, head, (ws) => {
        wss.emit('connection', ws, request);
      });
    }
  });

  wss.on("connection", (ws) => {
    let session = null;

    const send = (data) => {
      if (ws.readyState === ws.OPEN) {
        ws.send(JSON.stringify(data));
      }
    };

    ws.on("message", async (raw) => {
      console.log("Raw WS message:", raw.toString());
      try {
        const msg = JSON.parse(raw.toString());

        switch (msg.type) {
          case "start": {
            console.log("Start message received for role:", msg.role);
            const role = msg.role;
            if (!INTERVIEW_QUESTIONS[role]) {
              console.error("Invalid role:", role);
              send({ type: "error", content: "Invalid role selected." });
              return;
            }
            session = new InterviewSession(ws, role);
            try {
              await session.start();
            } catch (err) {
              console.error("Gemini start error:", err.message);
              send({ type: "error", content: "Failed to generate question. Check Gemini API key or try again." });
            }
            break;
          }

          case "answer": {
            if (!session) {
              send({ type: "error", content: "Session not started." });
              return;
            }
            try {
              await session.handleAnswer(msg.content, msg.question);
            } catch (err) {
              console.error("Gemini answer error:", err.message);
              send({ type: "error", content: "Failed to process answer. Try again." });
            }
            break;
          }

          case "end": {
            if (session) {
              try {
                const summary = await session.endEarly();
                send(summary);
              } catch (err) {
                console.error("Gemini summary error:", err.message);
                send({ type: "summary", content: "Interview ended. Summary could not be generated." });
              }
            }
            break;
          }

          default:
            send({ type: "error", content: "Unknown message type." });
        }
      } catch (err) {
        console.error("Interview WS error:", err.message);
        send({ type: "error", content: "Server error processing message." });
      }
    });

    ws.on("close", () => {});

    send({ type: "connected", message: "Interview connected." });
  });

  return wss;
}

module.exports = { setupInterviewWebSocket };