const { GoogleGenAI } = require('@google/genai');
require('dotenv').config();
const key = process.env.GEMINI_KEY;
const ai = new GoogleGenAI({ apiKey: key.trim() });
const role = 'frontend-developer';
const focus = 'Focus on frontend development: React, CSS, JavaScript, performance optimization, accessibility, state management, responsive design.';
const prev = 'Q1: Walk me through your approach to building a highly performant auto-complete search component in React.\nCandidate: I would use React hooks like useState and useMemo for state management, implement virtual scrolling for performance.';
ai.models.generateContent({
  model: 'gemini-2.5-flash',
  contents: 'You are interviewing a candidate for a ' + role.replace('-', ' ') + '. ' + focus + '\n\nPrevious questions and answers:\n' + prev + '\n\nFirst, give brief feedback (2-3 sentences) on the candidate last answer. Then ask the NEXT interview question (question number 2 of 5).\n\nFormat:\nFEEDBACK: <brief feedback>\nQUESTION: <next question>'
}).then(r => { console.log(r.text); }).catch(e => console.error('Error:', e.message));
