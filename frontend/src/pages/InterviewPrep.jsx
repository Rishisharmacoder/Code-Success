import { useNavigate } from "react-router";
import { motion } from "framer-motion";
import StitchLayout from "../components/stitch/StitchLayout";
import Icon from "../components/stitch/Icon";
import AnimatedBackground from "../components/ui/AnimatedBackground";

const ROLES = [
  { id: "fullstack-developer", label: "Full-Stack Developer", icon: "code", desc: "React, Node.js, databases, system design, deployment" },
  { id: "frontend-developer", label: "Frontend Developer", icon: "front_hand", desc: "React, CSS, JS, performance, accessibility, responsive design" },
  { id: "backend-developer", label: "Backend Developer", icon: "dns", desc: "Node.js, APIs, databases, caching, microservices, security" },
  { id: "ai-engineer", label: "AI/ML Engineer", icon: "psychology", desc: "LLMs, RAG, vector DBs, model deployment, prompt engineering" },
  { id: "mobile-developer", label: "Mobile App Developer", icon: "smartphone", desc: "React Native, iOS, Android, state mgmt, native modules" },
  { id: "devops-engineer", label: "DevOps Engineer", icon: "cloud", desc: "CI/CD, Docker, K8s, cloud infra, monitoring, IaC" },
  { id: "data-scientist", label: "Data Scientist", icon: "bar_chart", desc: "SQL, Python, stats, ML pipelines, visualization, A/B testing" },
  { id: "cybersecurity-engineer", label: "Cybersecurity Engineer", icon: "security", desc: "Network security, cryptography, OWASP, pentesting" },
];

export default function InterviewPrep() {
  const navigate = useNavigate();

  return (
    <><AnimatedBackground />
    <StitchLayout active="interview">
      <motion.main initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }} className="mx-auto w-full max-w-container-max flex-grow px-margin-mobile py-8 md:px-margin-desktop">
        <div className="mb-10 text-center">
          <Icon name="record_voice_over" className="mx-auto mb-3 text-5xl text-primary" />
          <h1 className="mb-2 font-headline-xl">AI Mock Interview</h1>
          <p className="mx-auto max-w-xl font-body-lg text-on-surface-variant">
            Select a role and get interviewed by AI. Real questions, real feedback — all in real-time with WebSocket.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {ROLES.map((role, i) => (
            <motion.button
              key={role.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05, duration: 0.3 }}
              onClick={() => navigate(`/interview/session/${role.id}`)}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className="group flex flex-col items-center gap-3 rounded-xl border border-outline-variant bg-surface-container p-6 text-left transition-colors hover:border-primary hover:bg-surface-container-high"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary transition-colors group-hover:bg-primary/20">
                <Icon name={role.icon} size={28} />
              </div>
              <h3 className="font-headline-sm">{role.label}</h3>
              <p className="text-center font-body-sm text-on-surface-variant">{role.desc}</p>
            </motion.button>
          ))}
        </div>
      </motion.main>
    </StitchLayout></>
  );
}
