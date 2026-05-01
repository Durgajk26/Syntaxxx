"use client";
import { useState, useEffect } from "react";
import {
  SEEDLING_QUESTIONS,
  APPRENTICE_QUESTIONS,
  MAGE_QUESTIONS,
  ARCHMAGE_QUESTIONS,
  RANK_TESTS,
  type Question,
} from "../data/questions";

// ─── CONSTANTS ────────────────────────────────────────────────────────────────

const LEVEL_MAP: Record<string, Question[]> = {
  seedling: SEEDLING_QUESTIONS,
  apprentice: APPRENTICE_QUESTIONS,
  mage: MAGE_QUESTIONS,
  archmage: ARCHMAGE_QUESTIONS,
};

const LEVELS = [
  { id: "seedling", label: "🌱 Absolute Zero", desc: "I have no idea what Python is", color: "border-green-500 text-green-400", startRank: "Seedling 🌱" },
  { id: "apprentice", label: "⚡ Beginner", desc: "I've seen code but can't write it", color: "border-blue-500 text-blue-400", startRank: "Apprentice ⚡" },
  { id: "mage", label: "🔥 Intermediate", desc: "I know basics, want to go deeper", color: "border-orange-500 text-orange-400", startRank: "Mage 🔥" },
  { id: "archmage", label: "💀 Fire Level", desc: "Hit me with the hard stuff", color: "border-red-500 text-red-400", startRank: "Archmage 💀" },
];

const CLASSES = [
  { id: "wizard", name: "The Wizard", icon: "🧙‍♀️", desc: "Master of ancient spells.", project: "Magic Spell Checker", color: "border-purple-500 text-purple-400" },
  { id: "alchemist", name: "The Alchemist", icon: "⚗️", desc: "Transforms errors into solutions.", project: "Data Potion Analyser", color: "border-yellow-500 text-yellow-400" },
  { id: "knight", name: "The Knight", icon: "⚔️", desc: "Bold and fearless.", project: "Battle Score Tracker", color: "border-red-500 text-red-400" },
];

const QUESTION_TYPE_LABELS: Record<string, { label: string; color: string; desc: string }> = {
  fill: { label: "FILL THE BLANK", color: "text-blue-400 border-blue-800", desc: "Complete the missing code" },
  predict: { label: "PREDICT OUTPUT", color: "text-yellow-400 border-yellow-800", desc: "What does this print?" },
  debug: { label: "SPOT THE BUG", color: "text-red-400 border-red-800", desc: "Find and fix the error" },
};

const getRank = (xp: number) => {
  if (xp >= 500) return { rank: "Grand Archmage", icon: "👑", color: "text-yellow-300" };
  if (xp >= 300) return { rank: "Archmage", icon: "💀", color: "text-red-400" };
  if (xp >= 150) return { rank: "Mage", icon: "🔥", color: "text-orange-400" };
  if (xp >= 60) return { rank: "Apprentice", icon: "⚡", color: "text-blue-400" };
  return { rank: "Seedling", icon: "🌱", color: "text-green-400" };
};

// ─── STYLES ───────────────────────────────────────────────────────────────────

const bg = { backgroundImage: "radial-gradient(ellipse at center, #1a0a2e 0%, #0a0a0f 70%)" };
const gText = { background: "linear-gradient(135deg, #a855f7, #ec4899, #f59e0b)", WebkitBackgroundClip: "text" as const, WebkitTextFillColor: "transparent" as const };
const gBtn = { background: "linear-gradient(135deg, #a855f7, #ec4899)" };

// ─── APP ─────────────────────────────────────────────────────────────────────

export default function Home() {
  const [screen, setScreen] = useState("home");
  const [name, setName] = useState("");
  const [selectedClass, setSelectedClass] = useState("");
  const [selectedLevel, setSelectedLevel] = useState("");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [current, setCurrent] = useState(0);
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState<"" | "correct" | "wrong" | "timeout">("") ;
  const [xp, setXp] = useState(0);
  const [lives, setLives] = useState(3);
  const [streak, setStreak] = useState(0);
  const [particles, setParticles] = useState<{ id: number; x: number; y: number }[]>([]);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [wrongCount, setWrongCount] = useState(0);
  const [showExplanation, setShowExplanation] = useState(false);
  const [rankTest, setRankTest] = useState<Question[] | null>(null);
  const [rankTestIndex, setRankTestIndex] = useState(0);
  const [rankTestScore, setRankTestScore] = useState(0);
  const [rankTestAnswer, setRankTestAnswer] = useState("");
  const [rankTestFeedback, setRankTestFeedback] = useState<"" | "correct" | "wrong">("");
  const [unlockedRanks, setUnlockedRanks] = useState<string[]>([]);

  // Timer for archmage
  useEffect(() => {
    if (timeLeft === null || timeLeft <= 0) return;
    const t = setTimeout(() => setTimeLeft((v) => (v ?? 1) - 1), 1000);
    return () => clearTimeout(t);
  }, [timeLeft]);

  useEffect(() => {
    if (timeLeft === 0 && feedback === "") {
      setFeedback("timeout");
      setLives((l) => Math.max(0, l - 1));
    }
  }, [timeLeft, feedback]);

  const startQuestion = (q: Question) => {
    setAnswer("");
    setFeedback("");
    setShowExplanation(false);
    if (q.timeLimit) setTimeLeft(q.timeLimit);
    else setTimeLeft(null);
  };

  const spawnParticles = () => {
    const p = Array.from({ length: 10 }, (_, i) => ({ id: Date.now() + i, x: Math.random() * 80 + 10, y: Math.random() * 60 + 20 }));
    setParticles(p);
    setTimeout(() => setParticles([]), 1500);
  };

  const checkAnswer = () => {
    const q = questions[current];
    const correct = answer.trim().toLowerCase() === q.answer.toLowerCase();
    if (correct) {
      setFeedback("correct");
      setXp((x) => x + q.xp);
      setStreak((s) => s + 1);
      setTimeLeft(null);
      spawnParticles();
      setShowExplanation(true);
    } else {
      setFeedback("wrong");
      setLives((l) => Math.max(0, l - 1));
      setWrongCount((w) => w + 1);
      setStreak(0);
      setShowExplanation(true);
    }
  };

  const nextQuestion = () => {
    if (current + 1 >= questions.length) {
      setScreen("complete");
    } else {
      setCurrent((c) => c + 1);
      startQuestion(questions[current + 1]);
    }
  };

  const startRankTest = (rankId: string) => {
    const test = RANK_TESTS[rankId];
    if (!test) return;
    setRankTest(test);
    setRankTestIndex(0);
    setRankTestScore(0);
    setRankTestAnswer("");
    setRankTestFeedback("");
    setScreen("ranktest");
  };

  const checkRankAnswer = () => {
    if (!rankTest) return;
    const q = rankTest[rankTestIndex];
    const correct = rankTestAnswer.trim().toLowerCase() === q.answer.toLowerCase();
    setRankTestFeedback(correct ? "correct" : "wrong");
    if (correct) setRankTestScore((s) => s + 1);
    setTimeout(() => {
      if (rankTestIndex + 1 >= rankTest.length) {
        const passed = (correct ? rankTestScore + 1 : rankTestScore) >= 4;
        if (passed) {
          const rankId = rankTest[0].id.split("_")[1];
          setUnlockedRanks((r) => [...r, rankId]);
        }
        setScreen(passed ? "rankpass" : "rankfail");
      } else {
        setRankTestIndex((i) => i + 1);
        setRankTestAnswer("");
        setRankTestFeedback("");
      }
    }, 800);
  };

  // ── HOME ──────────────────────────────────────────────────────────────────
  if (screen === "home") return (
    <main className="min-h-screen flex flex-col items-center justify-center gap-8 font-mono px-6 relative overflow-hidden" style={bg}>
      <div className="text-7xl animate-bounce">🧙‍♀️</div>
      <p className="text-purple-400 text-sm tracking-widest uppercase">&gt; PCEP-aligned Python learning_</p>
      <h1 className="text-8xl font-bold text-center" style={gText}>SYNTAXX</h1>
      <p className="text-zinc-400 text-lg max-w-lg text-center leading-8">
        Master Python through gamified challenges. Earn your rank. Push your project to GitHub.
      </p>
      <div className="flex gap-4 flex-wrap justify-center">
        {["fill the blank", "predict output", "spot the bug"].map((t) => (
          <span key={t} className="text-xs border border-zinc-700 text-zinc-500 px-3 py-1 rounded-full">{t}</span>
        ))}
      </div>
      <button onClick={() => setScreen("character")} className="px-10 py-5 text-black font-bold text-xl rounded-lg hover:scale-105 transition-all shadow-lg shadow-purple-900" style={gBtn}>
        [ ENTER THE ACADEMY ]
      </button>
      <div className="flex gap-8 text-zinc-700 text-xs tracking-widest">
        <span>45 QUESTIONS</span><span>4 LEVELS</span><span>PCEP ALIGNED</span>
      </div>
    </main>
  );

  // ── CHARACTER ─────────────────────────────────────────────────────────────
  if (screen === "character") return (
    <main className="min-h-screen flex flex-col items-center justify-center gap-8 font-mono px-6 py-12" style={bg}>
      <h1 className="text-4xl font-bold text-white">Who are you?</h1>
      <input type="text" placeholder="Enter your wizard name..." value={name}
        onChange={(e) => setName(e.target.value)}
        className="bg-transparent border-2 border-purple-500 text-purple-300 px-5 py-4 font-mono text-xl w-96 focus:outline-none rounded-lg text-center placeholder-zinc-700" />
      <div className="grid grid-cols-1 gap-6 w-full max-w-4xl sm:grid-cols-3">
        {CLASSES.map((c) => (
          <div key={c.id} onClick={() => setSelectedClass(c.id)}
            className={`border-2 p-8 cursor-pointer transition-all flex flex-col gap-4 rounded-xl ${selectedClass === c.id ? c.color + " bg-zinc-900 scale-105" : "border-zinc-800 text-zinc-500 hover:border-zinc-600"}`}>
            <div className="text-6xl text-center">{c.icon}</div>
            <div className={`text-xl font-bold text-center ${selectedClass === c.id ? "" : "text-zinc-400"}`}>{c.name}</div>
            <div className="text-sm text-zinc-500 text-center">{c.desc}</div>
            <div className={`text-sm font-bold text-center ${selectedClass === c.id ? "text-green-400" : "text-zinc-700"}`}>🏗️ {c.project}</div>
          </div>
        ))}
      </div>
      {selectedClass && name && (
        <button onClick={() => setScreen("level")} className="px-10 py-5 text-black font-bold text-xl rounded-lg hover:scale-105 transition-all" style={gBtn}>
          [ CHOOSE YOUR LEVEL ]
        </button>
      )}
    </main>
  );

  // ── LEVEL ─────────────────────────────────────────────────────────────────
  if (screen === "level") return (
    <main className="min-h-screen flex flex-col items-center justify-center gap-8 font-mono px-6 py-12" style={bg}>
      <p className="text-purple-400 text-base tracking-widest">&gt; BE HONEST — QUESTIONS ADAPT TO YOUR LEVEL_</p>
      <h1 className="text-4xl font-bold text-white">Pick your level</h1>
      <div className="grid grid-cols-1 gap-6 w-full max-w-3xl sm:grid-cols-2">
        {LEVELS.map((l) => (
          <div key={l.id} onClick={() => setSelectedLevel(l.id)}
            className={`border-2 p-8 cursor-pointer transition-all flex flex-col gap-3 rounded-xl ${selectedLevel === l.id ? l.color + " bg-zinc-900 scale-105" : "border-zinc-800 text-zinc-500 hover:border-zinc-600"}`}>
            <div className="text-3xl font-bold">{l.label}</div>
            <div className={`text-lg ${selectedLevel === l.id ? "" : "text-zinc-400"}`}>{l.desc}</div>
            <div className="text-sm text-zinc-600 font-bold mt-2">Starting rank: {l.startRank}</div>
          </div>
        ))}
      </div>
      {selectedLevel && (
        <button onClick={() => {
          const qs = LEVEL_MAP[selectedLevel];
          setQuestions(qs);
          setCurrent(0);
          startQuestion(qs[0]);
          setXp(0); setLives(3); setStreak(0); setWrongCount(0);
          setScreen("game");
        }} className="px-10 py-5 text-black font-bold text-xl rounded-lg hover:scale-105 transition-all shadow-lg shadow-purple-900" style={gBtn}>
          [ BEGIN TRAINING, {name.toUpperCase()} ]
        </button>
      )}
    </main>
  );

  // ── GAME ──────────────────────────────────────────────────────────────────
  if (screen === "game" && questions.length > 0) {
    const q = questions[current];
    const typeInfo = QUESTION_TYPE_LABELS[q.type];
    const rank = getRank(xp);
    const progress = Math.round(((current) / questions.length) * 100);

    return (
      <main className="min-h-screen flex flex-col items-center justify-center gap-5 font-mono px-6 relative overflow-hidden" style={bg}>
        {particles.map((p) => (
          <span key={p.id} className="absolute text-2xl pointer-events-none animate-ping" style={{ left: `${p.x}%`, top: `${p.y}%` }}>✨</span>
        ))}

        {/* HUD */}
        <div className="flex gap-6 text-xs text-zinc-500 tracking-widest flex-wrap justify-center">
          <span>{name.toUpperCase()}</span>
          <span>RANK: <span className={`font-bold ${rank.color}`}>{rank.icon} {rank.rank}</span></span>
          <span>XP: <span className="text-yellow-400 font-bold">{xp}</span></span>
          <span>STREAK: <span className="text-orange-400 font-bold">{streak}🔥</span></span>
          <span className="text-lg">{"❤️".repeat(lives)}{"🖤".repeat(3 - lives)}</span>
        </div>

        {/* Progress bar */}
        <div className="w-full max-w-xl bg-zinc-900 rounded-full h-2">
          <div className="h-2 rounded-full transition-all" style={{ width: `${progress}%`, background: "linear-gradient(90deg, #a855f7, #ec4899)" }} />
        </div>
        <p className="text-zinc-600 text-xs">{current + 1} / {questions.length} — {q.pcepBlock}</p>

        {/* Question type badge */}
        <div className={`border px-4 py-1 rounded-full text-xs font-bold tracking-widest ${typeInfo.color}`}>
          {typeInfo.label} — {typeInfo.desc}
        </div>

        {/* Timer (archmage) */}
        {timeLeft !== null && (
          <div className={`text-2xl font-bold ${timeLeft <= 10 ? "text-red-400 animate-pulse" : "text-zinc-400"}`}>
            ⏱ {timeLeft}s
          </div>
        )}

        {/* Code block */}
        <div className={`bg-zinc-900 border-2 p-6 w-full max-w-xl rounded-xl transition-all ${feedback === "wrong" || feedback === "timeout" ? "border-red-500" : feedback === "correct" ? "border-green-500" : "border-zinc-700"}`}>
          <p className="text-zinc-500 text-xs mb-4 tracking-widest"># {q.question}</p>
          {q.code.split("\n").map((line, i) => (
            <p key={i} className={`font-mono text-base leading-8 ${line.includes("___") ? "text-yellow-400" : "text-zinc-300"}`}>
              {line || <>&nbsp;</>}
            </p>
          ))}
        </div>

        {/* Answer input */}
        {feedback === "" && (
          <div className="flex gap-3 w-full max-w-xl">
            <input type="text" placeholder={q.hint || "Type your answer..."}
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && checkAnswer()}
              className="flex-1 bg-transparent border-2 border-purple-500 text-purple-300 px-5 py-4 font-mono text-lg focus:outline-none focus:border-purple-300 placeholder-zinc-700 rounded-xl" />
            <button onClick={checkAnswer} className="px-8 py-4 text-black font-bold text-lg rounded-xl hover:scale-105 transition-all" style={gBtn}>
              [ CAST ]
            </button>
          </div>
        )}

        {/* Feedback */}
        {feedback === "correct" && (
          <div className="text-center flex flex-col gap-2">
            <p className="text-green-400 text-xl font-bold animate-bounce">✨ Correct! +{q.xp} XP {streak > 1 ? `🔥 ${streak} streak!` : ""}</p>
          </div>
        )}
        {(feedback === "wrong" || feedback === "timeout") && (
          <div className="text-center flex flex-col gap-2">
            <p className="text-red-400 text-lg font-bold">{feedback === "timeout" ? "⏱ Time's up!" : "❌ Wrong!"} {lives > 0 ? `${lives} lives left.` : "No lives left!"}</p>
            <p className="text-zinc-500 text-sm">Correct answer: <span className="text-yellow-400 font-bold">{q.answer}</span></p>
          </div>
        )}

        {/* Explanation */}
        {showExplanation && (
          <div className="border border-purple-900 bg-purple-950 bg-opacity-20 px-6 py-3 rounded-xl max-w-xl w-full">
            <p className="text-zinc-400 text-sm leading-7">💡 {q.explanation}</p>
          </div>
        )}

        {/* Next button */}
        {feedback !== "" && (
          <button onClick={nextQuestion} className="px-8 py-4 text-black font-bold text-lg rounded-xl hover:scale-105 transition-all" style={gBtn}>
            {current + 1 >= questions.length ? "[ SEE YOUR RESULTS ]" : "[ NEXT QUESTION ]"}
          </button>
        )}
      </main>
    );
  }

  // ── COMPLETE ──────────────────────────────────────────────────────────────
  if (screen === "complete") {
    const rank = getRank(xp);
    const accuracy = Math.round(((questions.length - wrongCount) / questions.length) * 100);
    const nextRankTest = selectedLevel === "seedling" ? "apprentice" : selectedLevel === "apprentice" ? "mage" : selectedLevel === "mage" ? "archmage" : null;

    return (
      <main className="min-h-screen flex flex-col items-center justify-center gap-8 font-mono px-6" style={bg}>
        <div className="text-7xl animate-bounce">🏆</div>
        <p className="text-purple-400 text-sm tracking-widest">&gt; TRAINING COMPLETE_</p>
        <h1 className="text-5xl font-bold text-center" style={gText}>{rank.icon} {rank.rank}</h1>

        <div className="grid grid-cols-3 gap-4 w-full max-w-lg">
          {[
            { label: "XP Earned", value: xp, color: "text-yellow-400" },
            { label: "Accuracy", value: `${accuracy}%`, color: accuracy >= 70 ? "text-green-400" : "text-red-400" },
            { label: "Streak", value: `${streak}🔥`, color: "text-orange-400" },
          ].map((s) => (
            <div key={s.label} className="border border-zinc-800 rounded-xl p-4 text-center bg-zinc-900">
              <div className={`text-2xl font-bold ${s.color}`}>{s.value}</div>
              <div className="text-xs text-zinc-600 mt-1">{s.label}</div>
            </div>
          ))}
        </div>

        {accuracy >= 70 && nextRankTest && !unlockedRanks.includes(nextRankTest) && (
          <div className="border-2 border-yellow-500 bg-yellow-950 bg-opacity-20 p-6 rounded-xl max-w-lg text-center flex flex-col gap-3">
            <p className="text-yellow-400 text-lg font-bold">⚡ You qualify for the Rank Test!</p>
            <p className="text-zinc-400 text-sm">Score 4/5 to unlock the next rank. No hints. No retries.</p>
            <button onClick={() => startRankTest(nextRankTest)} className="px-8 py-3 text-black font-bold rounded-lg hover:scale-105 transition-all" style={{ background: "linear-gradient(135deg, #f59e0b, #d97706)" }}>
              [ TAKE THE RANK TEST ]
            </button>
          </div>
        )}

        {accuracy < 70 && (
          <p className="text-red-400 text-base text-center max-w-md">You need 70%+ accuracy to unlock the rank test. Practice more and try again!</p>
        )}

        <div className="flex gap-4 flex-wrap justify-center">
          <button onClick={() => { setCurrent(0); startQuestion(questions[0]); setXp(0); setLives(3); setStreak(0); setWrongCount(0); setScreen("game"); }}
            className="px-8 py-4 border-2 border-purple-500 text-purple-400 text-lg hover:bg-purple-950 rounded-xl transition-colors">
            [ RETRY ]
          </button>
          <button onClick={() => setScreen("home")} className="px-8 py-4 border-2 border-zinc-700 text-zinc-400 text-lg hover:bg-zinc-900 rounded-xl transition-colors">
            [ HOME ]
          </button>
        </div>
      </main>
    );
  }

  // ── RANK TEST ─────────────────────────────────────────────────────────────
  if (screen === "ranktest" && rankTest) {
    const q = rankTest[rankTestIndex];
    return (
      <main className="min-h-screen flex flex-col items-center justify-center gap-6 font-mono px-6" style={bg}>
        <div className="text-5xl">⚔️</div>
        <p className="text-yellow-400 text-sm tracking-widest">&gt; RANK TEST — NO HINTS — NO RETRIES_</p>
        <p className="text-zinc-500 text-sm">{rankTestIndex + 1} / {rankTest.length} — Score {rankTestScore} so far</p>

        <div className="bg-zinc-900 border-2 border-yellow-700 p-6 w-full max-w-xl rounded-xl">
          <p className="text-zinc-500 text-xs mb-4"># {QUESTION_TYPE_LABELS[q.type].label}</p>
          {q.code.split("\n").map((line, i) => (
            <p key={i} className={`font-mono text-base leading-8 ${line.includes("___") ? "text-yellow-400" : "text-zinc-300"}`}>
              {line || <>&nbsp;</>}
            </p>
          ))}
          <p className="text-zinc-400 text-sm mt-4">{q.question}</p>
        </div>

        <div className="flex gap-3 w-full max-w-xl">
          <input type="text" placeholder="Your answer..." value={rankTestAnswer}
            onChange={(e) => setRankTestAnswer(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && rankTestFeedback === "" && checkRankAnswer()}
            disabled={rankTestFeedback !== ""}
            className="flex-1 bg-transparent border-2 border-yellow-600 text-yellow-300 px-5 py-4 font-mono text-lg focus:outline-none rounded-xl placeholder-zinc-700" />
          <button onClick={() => rankTestFeedback === "" && checkRankAnswer()}
            className="px-8 py-4 text-black font-bold text-lg rounded-xl hover:scale-105 transition-all"
            style={{ background: "linear-gradient(135deg, #f59e0b, #d97706)" }}>
            [ ANSWER ]
          </button>
        </div>

        {rankTestFeedback === "correct" && <p className="text-green-400 text-xl font-bold">✅ Correct!</p>}
        {rankTestFeedback === "wrong" && <p className="text-red-400 text-xl font-bold">❌ Wrong — correct: <span className="text-yellow-400">{q.answer}</span></p>}
      </main>
    );
  }

  // ── RANK PASS ─────────────────────────────────────────────────────────────
  if (screen === "rankpass") return (
    <main className="min-h-screen flex flex-col items-center justify-center gap-8 font-mono px-6" style={bg}>
      <div className="text-8xl animate-bounce">🏆</div>
      <h1 className="text-4xl font-bold text-center" style={gText}>Rank Unlocked!</h1>
      <p className="text-green-400 text-xl">You passed the rank test! Score: {rankTestScore}/5</p>
      <p className="text-zinc-400 text-lg text-center max-w-md">Your rank badge is ready to share on LinkedIn. Next step — push your final project to GitHub.</p>
      <div className="flex gap-4">
        <button onClick={() => setScreen("home")} className="px-8 py-4 border-2 border-purple-500 text-purple-400 text-lg hover:bg-purple-950 rounded-xl transition-colors">[ HOME ]</button>
        <button className="px-8 py-4 text-black font-bold text-lg rounded-xl hover:scale-105 transition-all" style={gBtn}>[ PUSH TO GITHUB ]</button>
      </div>
    </main>
  );

  // ── RANK FAIL ─────────────────────────────────────────────────────────────
  if (screen === "rankfail") return (
    <main className="min-h-screen flex flex-col items-center justify-center gap-8 font-mono px-6" style={bg}>
      <div className="text-7xl">💀</div>
      <h1 className="text-4xl font-bold text-white">Not quite.</h1>
      <p className="text-red-400 text-xl">Score: {rankTestScore}/5 — Need 4/5 to pass.</p>
      <p className="text-zinc-400 text-lg text-center max-w-md">Ranks are earned, not given. Practice more and come back stronger.</p>
      <div className="flex gap-4">
        <button onClick={() => setScreen("home")} className="px-8 py-4 border-2 border-zinc-700 text-zinc-400 text-lg hover:bg-zinc-900 rounded-xl transition-colors">[ PRACTICE MORE ]</button>
      </div>
    </main>
  );

  return null;
}