import { useEffect, useState } from "react";
import { NavLink } from "react-router";
import { useSelector } from "react-redux";
import axiosClient from "../utils/axiosClient";
import StitchLayout from "../components/stitch/StitchLayout";
import Icon from "../components/stitch/Icon";
import AnimatedBackground from "../components/ui/AnimatedBackground";
import TextType from "../components/ui/TextType";
import LiquidEther from "../components/ui/LiquidEther";

const features = [
  {
    icon: "code",
    title: "Practice Problems",
    desc: (s) => `${s ? s.problemCount : "100+"} live coding challenges with run, submit, and AI tutor support.`,
    link: "/problems",
    color: "text-primary",
    span: "md:col-span-8",
  },
  {
    icon: "emoji_events",
    title: "Coding Contests",
    desc: () => "Compete in timed contests, climb the leaderboard, and earn XP.",
    link: "/contests",
    color: "text-tertiary",
    span: "md:col-span-4",
  },
  {
    icon: "forum",
    title: "Community Discussions",
    desc: () => "Share knowledge, ask doubts, and connect with fellow developers.",
    link: "/discuss",
    color: "text-secondary",
    span: "md:col-span-5",
  },
  {
    icon: "monitoring",
    title: "Your Dashboard",
    desc: () => "Track solved problems, submission stats, and coding activity at a glance.",
    link: "/dashboard",
    color: "text-primary",
    span: "md:col-span-7",
  },
  {
    icon: "smart_toy",
    title: "AI DSA Tutor",
    desc: () => "Get hints, code reviews, and explanations powered by Gemini AI.",
    link: "/problems",
    color: "text-secondary",
    span: "md:col-span-5",
  },
  {
    icon: "stadia_controller",
    title: "Coding Arena",
    desc: () => "Race against the clock with random problems in timed game mode.",
    link: "/game",
    color: "text-tertiary",
    span: "md:col-span-7",
  },
];

export default function Landing() {
  const { isAuthenticated } = useSelector((s) => s.auth);
  const [stats, setStats] = useState(null);
  const [featuresList] = useState(features);

  useEffect(() => {
    axiosClient
      .get("/user/public-stats")
      .then((r) => setStats(r.data))
      .catch(() => setStats(null));
  }, []);

  return (
    <StitchLayout footer>
      <div className="fixed inset-0 z-0 pointer-events-none">
        <LiquidEther
          colors={['#6B3FFF', '#FF6BEB', '#7DF9FF']}
          mouseForce={30}
          cursorSize={120}
          resolution={0.6}
          autoDemo={true}
          autoSpeed={0.8}
          autoIntensity={3}
        />
      </div>
      <AnimatedBackground />
      <main className="relative z-10 flex w-full flex-grow flex-col items-center">
        <section className="relative mx-auto flex w-full max-w-container-max flex-col items-center justify-center overflow-hidden px-margin-mobile py-20 text-center md:px-margin-desktop md:py-32">
          <div
            className="pointer-events-none absolute inset-0 opacity-20"
            style={{ backgroundImage: "radial-gradient(circle at 50% 0%, #4be277 0%, transparent 50%)" }}
          />
          <h1 className="z-10 mb-6 max-w-4xl font-bold text-[48px] leading-[56px] md:text-[72px] md:leading-[84px] tracking-tight">
            Master the Art of{" "}
            <TextType
              as="span"
              text={["Coding", "Algorithms", "Problem Solving", "Competition", "Innovation"]}
              typingSpeed={80}
              deletingSpeed={40}
              pauseDuration={2000}
              showCursor={true}
              cursorCharacter="|"
              textColors={["#4be277", "#adc6ff", "#ffba61", "#22c55e", "#4be277"]}
              className="text-type-inline"
            />
          </h1>
          <p className="z-10 mb-6 max-w-2xl font-body-lg text-body-lg md:text-[18px] md:leading-[28px] text-on-surface-variant">
            A high-performance environment engineered for developers. Solve complex algorithms, compete in global
            contests, and elevate your technical prowess with our robust learning platform.
          </p>
          {stats && (
            <div className="z-10 mb-10 flex flex-wrap justify-center gap-8 font-code-md">
              <div className="flex flex-col items-center">
                <span className="text-headline-lg text-primary font-bold">{stats.problemCount}+</span>
                <span className="text-on-surface-variant text-code-sm">Problems</span>
              </div>
              <div className="flex flex-col items-center">
                <span className="text-headline-lg text-secondary font-bold">{stats.userCount}+</span>
                <span className="text-on-surface-variant text-code-sm">Users</span>
              </div>
              <div className="flex flex-col items-center">
                <span className="text-headline-lg text-tertiary font-bold">{stats.solvedSubmissions}+</span>
                <span className="text-on-surface-variant text-code-sm">Submissions</span>
              </div>
            </div>
          )}
          <div className="z-10 flex flex-col gap-4 sm:flex-row">
            <NavLink
              to={isAuthenticated ? "/problems" : "/signup"}
              className="rounded bg-primary px-8 py-3 font-body-md font-medium text-on-primary shadow-[0_0_15px_rgba(75,226,119,0.3)] transition-all hover:bg-surface-tint active:scale-95"
            >
              {isAuthenticated ? "Start Practicing" : "Get Started Free"}
            </NavLink>
            <NavLink
              to="/problems"
              className="flex items-center justify-center gap-2 rounded border border-outline px-8 py-3 font-body-md font-medium text-on-surface transition-all hover:bg-surface-variant active:scale-95"
            >
              <Icon name="terminal" size={20} />
              Explore Problems
            </NavLink>
          </div>
        </section>

        <section className="mx-auto flex w-full max-w-container-max flex-col px-margin-mobile py-16 md:px-margin-desktop">
          <div className="mb-10 text-center">
            <h2 className="font-headline-lg text-headline-lg mb-2">Everything you need to ace coding interviews</h2>
            <p className="text-body-md text-on-surface-variant">A complete platform built for serious developers.</p>
          </div>
          <div className="grid auto-rows-[minmax(240px,auto)] grid-cols-1 gap-gutter md:grid-cols-12">
            {featuresList.map((f) => (
              <div key={f.title} className={`rounded-xl border border-outline-variant bg-surface-container-low p-8 transition-all hover:border-primary/40 hover:shadow-[0_0_20px_rgba(75,226,119,0.08)] ${f.span}`}>
                <Icon name={f.icon} className={`mb-4 text-[32px] ${f.color}`} />
                <h2 className="mb-2 font-headline-md">{f.title}</h2>
                <p className="font-body-md text-on-surface-variant">{f.desc(stats)}</p>
                <NavLink to={f.link} className={`mt-4 inline-block ${f.color} hover:underline font-medium`}>
                  Explore →
                </NavLink>
              </div>
            ))}
          </div>
        </section>
      </main>
    </StitchLayout>
  );
}
