import { useState, useRef } from "react";

// ─── Types ────────────────────────────────────────────────────────────────────

interface TopicItem {
  id: string;
  title: string;
  icon: string;
  concepts: string[];
  summary: string;
}

interface QuizQuestion {
  q: string;
  opts: string[];
  ans: number;
  exp: string;
}

interface SyllabusUnit {
  unit: string;
  title: string;
  subtopics: string[];
}

interface SyllabusData {
  className?: string;
  teacher?: string;
  topics?: SyllabusUnit[];
  error?: string;
}

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

type Level = "Beginner" | "Intermediate" | "Advanced" | "Teacher";
type View = "home" | "topics" | "detail" | "quiz" | "result" | "ai" | "syllabus";

// ─── Static data ──────────────────────────────────────────────────────────────

const LEVELS: Level[] = ["Beginner", "Intermediate", "Advanced", "Teacher"];

const TOPICS: Record<Level, TopicItem[]> = {
  Beginner: [
    { id: "b1", title: "Real Numbers & Number Line", icon: "①", concepts: ["Integers, rationals, irrationals", "Absolute value", "Ordering on a number line"], summary: "The foundation of all math — understanding different types of numbers and how they relate." },
    { id: "b2", title: "Order of Operations", icon: "②", concepts: ["PEMDAS/BODMAS", "Parentheses and grouping", "Exponents before multiply/divide"], summary: "Rules that ensure everyone gets the same answer when solving an expression." },
    { id: "b3", title: "Algebraic Expressions", icon: "③", concepts: ["Variables and constants", "Combining like terms", "Distributive property"], summary: "Using letters to represent unknown values and manipulating expressions." },
    { id: "b4", title: "Linear Equations", icon: "④", concepts: ["Solving one-step and two-step equations", "Balance method", "Checking solutions"], summary: "Finding the value of x that makes an equation true." },
    { id: "b5", title: "Graphing Basics", icon: "⑤", concepts: ["Coordinate plane", "Plotting points (x, y)", "Quadrants I–IV"], summary: "Reading and placing points on a two-dimensional grid." },
  ],
  Intermediate: [
    { id: "i1", title: "Functions & Function Notation", icon: "f(x)", concepts: ["Definition of a function", "f(x) notation", "Domain and range", "Vertical line test"], summary: "A function is a rule: each input has exactly one output. Central to all of pre-calc." },
    { id: "i2", title: "Polynomial Functions", icon: "xⁿ", concepts: ["Degree and leading coefficient", "End behavior", "Zeros / roots", "Factor theorem"], summary: "Polynomials are sums of power terms. Their shape and roots tell a complete story." },
    { id: "i3", title: "Rational Functions", icon: "p/q", concepts: ["Vertical & horizontal asymptotes", "Holes in the graph", "Long division of polynomials"], summary: "Ratios of polynomials — watch for undefined points and asymptotic behavior." },
    { id: "i4", title: "Exponential & Logarithmic Functions", icon: "eˣ", concepts: ["Exponential growth/decay", "Laws of logarithms", "Change of base", "Natural log ln"], summary: "Inverses of each other — exponents describe growth, logs undo it." },
    { id: "i5", title: "Systems of Equations", icon: "≡", concepts: ["Substitution method", "Elimination method", "Graphical interpretation", "No/infinite solutions"], summary: "Finding values that satisfy two or more equations simultaneously." },
  ],
  Advanced: [
    { id: "a1", title: "Trigonometry Fundamentals", icon: "sin", concepts: ["Unit circle", "Radian vs degree", "sin, cos, tan definitions", "Reference angles"], summary: "Trigonometry connects angles to ratios of sides — essential for modeling periodic phenomena." },
    { id: "a2", title: "Trig Identities & Equations", icon: "cos²", concepts: ["Pythagorean identities", "Sum/difference formulas", "Double-angle formulas", "Solving trig equations"], summary: "Identities are provable equalities; solving equations means finding all angle solutions." },
    { id: "a3", title: "Vectors & Parametric Equations", icon: "→v", concepts: ["Vector magnitude & direction", "Dot product", "Parametric curves", "Eliminating the parameter"], summary: "Vectors give math a direction. Parametric equations trace paths over time." },
    { id: "a4", title: "Conic Sections", icon: "⊙", concepts: ["Circle, ellipse, parabola, hyperbola", "Standard vs general form", "Foci and eccentricity"], summary: "Shapes formed by slicing a cone — each has a unique reflective or geometric property." },
    { id: "a5", title: "Sequences & Series", icon: "Σ", concepts: ["Arithmetic & geometric sequences", "Sigma notation", "Partial sums", "Convergence intro"], summary: "Patterns of numbers, and the sums of those patterns — a bridge to calculus." },
  ],
  Teacher: [
    { id: "t1", title: "Limits (Conceptual Foundation)", icon: "lim", concepts: ["Intuitive definition of limit", "One-sided limits", "Limit at infinity", "Continuity"], summary: "Limits formalize the idea of 'approaching' — the gateway concept to calculus." },
    { id: "t2", title: "Proof Techniques", icon: "∴", concepts: ["Direct proof", "Proof by contradiction", "Mathematical induction", "Counterexamples"], summary: "How mathematicians rigorously establish truth — a critical thinking framework." },
    { id: "t3", title: "Complex Numbers", icon: "i", concepts: ["Imaginary unit i = √−1", "Polar form & Euler's formula", "De Moivre's theorem", "Roots of unity"], summary: "Extending the real line to a plane — complex numbers complete the algebraic picture." },
    { id: "t4", title: "Matrices & Transformations", icon: "[]", concepts: ["Matrix operations", "Determinants", "Linear transformations", "Eigenvalue intuition"], summary: "Matrices encode transformations of space — foundational for linear algebra and beyond." },
    { id: "t5", title: "Polar & Spherical Coordinates", icon: "(r,θ)", concepts: ["Polar coordinate system", "Converting rectangular ↔ polar", "Polar graphs", "Rose curves & limaçons"], summary: "Alternative coordinate systems that make certain shapes and equations far simpler." },
  ],
};

const QUIZZES: Record<string, QuizQuestion[]> = {
  b1: [
    { q: "Which of these is irrational?", opts: ["0.5", "√2", "3/4", "−7"], ans: 1, exp: "√2 ≈ 1.41421… never repeats or terminates, making it irrational." },
    { q: "|−8| = ?", opts: ["−8", "8", "0", "64"], ans: 1, exp: "Absolute value gives the distance from zero, always non-negative." },
  ],
  b2: [
    { q: "Evaluate: 3 + 4 × 2", opts: ["14", "11", "10", "24"], ans: 1, exp: "Multiply first: 4×2 = 8, then add 3. Answer: 11." },
    { q: "Evaluate: (2 + 3)² − 1", opts: ["8", "24", "25", "26"], ans: 1, exp: "Parentheses first: (5)² = 25, then 25 − 1 = 24." },
  ],
  i1: [
    { q: "If f(x) = 2x + 1, what is f(3)?", opts: ["5", "7", "8", "6"], ans: 1, exp: "f(3) = 2(3) + 1 = 7." },
    { q: "Which relation is NOT a function?", opts: ["{(1,2),(2,3)}", "{(1,2),(1,3)}", "{(2,1),(3,1)}", "{(0,0)}"], ans: 1, exp: "Input 1 maps to both 2 and 3 — violates the one-output rule." },
  ],
  a1: [
    { q: "sin(90°) = ?", opts: ["0", "1", "−1", "√2/2"], ans: 1, exp: "At 90° on the unit circle, the y-coordinate (sin) equals 1." },
    { q: "π radians = ?°", opts: ["90°", "270°", "180°", "360°"], ans: 2, exp: "π radians is exactly half of 2π, which corresponds to 180°." },
  ],
  t1: [
    { q: "lim x→2 of (x² − 4)/(x − 2) = ?", opts: ["0", "2", "4", "undefined"], ans: 2, exp: "Factor: (x+2)(x−2)/(x−2) = x+2. As x→2, that → 4." },
    { q: "A function is continuous at x=a if…", opts: ["f(a) is defined only", "limit exists only", "limit = f(a) and both exist", "no vertical asymptote"], ans: 2, exp: "Continuity requires the limit to exist, the function to be defined, and them to be equal." },
  ],
};

const LEVEL_COLORS: Record<Level, { accent: string }> = {
  Beginner:     { accent: "#2e7d32" },
  Intermediate: { accent: "#1565c0" },
  Advanced:     { accent: "#6a1b9a" },
  Teacher:      { accent: "#e65100" },
};

// ─── Styles ───────────────────────────────────────────────────────────────────

const navBtn: React.CSSProperties = {
  background: "rgba(255,255,255,0.06)",
  border: "1px solid rgba(255,255,255,0.12)",
  borderRadius: 7,
  padding: "5px 12px",
  color: "#e8e8f0",
  fontSize: 12,
  cursor: "pointer",
  fontFamily: "inherit",
};

const backBtn: React.CSSProperties = {
  background: "none",
  border: "none",
  color: "#9ca3af",
  fontSize: 13,
  cursor: "pointer",
  padding: "4px 0",
  fontFamily: "inherit",
};

const actionBtn: React.CSSProperties = {
  border: "none",
  borderRadius: 11,
  padding: "13px",
  fontSize: 14,
  fontWeight: 600,
  cursor: "pointer",
  color: "#fff",
  fontFamily: "inherit",
};

// ─── Component ────────────────────────────────────────────────────────────────

export default function PreCalcApp() {
  const [level, setLevel] = useState<Level | null>(null);
  const [topic, setTopic] = useState<TopicItem | null>(null);
  const [view, setView] = useState<View>("home");
  const [quizIdx, setQuizIdx] = useState<number>(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState<number>(0);
  const [progress, setProgress] = useState<Record<string, number>>({});
  const [aiQuestion, setAiQuestion] = useState<string>("");
  const [aiLoading, setAiLoading] = useState<boolean>(false);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [syllabusLoading, setSyllabusLoading] = useState<boolean>(false);
  const [syllabusTopics, setSyllabusTopics] = useState<SyllabusData | null>(null);
  const [syllabusName, setSyllabusName] = useState<string>("");

  const fileInputRef = useRef<HTMLInputElement>(null);
  const hiddenFileRef = useRef<HTMLInputElement>(null);

  const colors = level ? LEVEL_COLORS[level] : LEVEL_COLORS.Beginner;

  // ── Syllabus upload ────────────────────────────────────────────────────────

  const handleSyllabusUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSyllabusName(file.name);
    setSyllabusLoading(true);
    setSyllabusTopics(null);

    try {
      const base64 = await new Promise<string>((res, rej) => {
        const reader = new FileReader();
        reader.onload = () => {
          const result = reader.result;
          if (typeof result === "string") {
            res(result.split(",")[1]);
          } else {
            rej(new Error("Unexpected FileReader result type"));
          }
        };
        reader.onerror = () => rej(new Error("Read failed"));
        reader.readAsDataURL(file);
      });

      const prompt = `Extract all units, topics, and subtopics from this pre-calculus syllabus. Return ONLY a JSON object (no markdown, no backticks, no explanation):
{"className":"Pre-Calculus","teacher":"Teacher Name","topics":[{"unit":"Unit 1","title":"Functions","subtopics":["Domain and range","Function notation"]}]}`;

      type MessageContent =
        | string
        | Array<
            | { type: "text"; text: string }
            | { type: "document"; source: { type: "base64"; media_type: string; data: string } }
            | { type: "image"; source: { type: "base64"; media_type: string; data: string } }
          >;

      let messageContent: MessageContent;

      if (file.type === "application/pdf") {
        messageContent = [
          { type: "document", source: { type: "base64", media_type: "application/pdf", data: base64 } },
          { type: "text", text: prompt },
        ];
      } else if (file.type.startsWith("image/")) {
        messageContent = [
          { type: "image", source: { type: "base64", media_type: file.type, data: base64 } },
          { type: "text", text: prompt },
        ];
      } else {
        const text = await file.text();
        messageContent = `${prompt}\n\nSYLLABUS:\n${text}`;
      }

      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages: [{ role: "user", content: messageContent }],
        }),
      });

      const data = await res.json();
      const raw: string = data.content?.[0]?.text ?? "{}";
      const clean = raw.replace(/```json|```/g, "").trim();
      const parsed: SyllabusData = JSON.parse(clean);
      setSyllabusTopics(parsed);
    } catch {
      setSyllabusTopics({ error: "Could not read syllabus. Try a clearer image or PDF." });
    }

    setSyllabusLoading(false);
  };

  // ── AI ask ─────────────────────────────────────────────────────────────────

  const askAI = async () => {
    if (!aiQuestion.trim()) return;
    setAiLoading(true);

    const syllabusCtx =
      syllabusTopics && !syllabusTopics.error
        ? `The student's class is "${syllabusTopics.className}". Their syllabus covers: ${
            syllabusTopics.topics
              ?.map((t: SyllabusUnit) => `${t.title} (${t.subtopics.join(", ")})`)
              .join("; ") ?? ""
          }. Always reference these specific topics.`
        : "";

    const topicCtx = topic
      ? `Currently studying: "${topic.title}" at ${level ?? "pre-calculus"} level.`
      : `Currently at ${level ?? "pre-calculus"} level.`;

    const history: ChatMessage[] = [...chatHistory, { role: "user", content: aiQuestion }];

    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: `You are a brilliant, encouraging pre-calculus tutor. ${topicCtx} ${syllabusCtx} Explain clearly with examples. Use plain text, no markdown.`,
          messages: history,
        }),
      });
      const data = await res.json();
      const reply: string = data.content?.[0]?.text ?? "Sorry, couldn't get a response.";
      setChatHistory([...history, { role: "assistant", content: reply }]);
    } catch {
      setChatHistory([...history, { role: "assistant", content: "Connection error. Please try again." }]);
    }

    setAiLoading(false);
    setAiQuestion("");
  };

  // ── Quiz ───────────────────────────────────────────────────────────────────

  const startQuiz = () => {
    setQuizIdx(0);
    setSelected(null);
    setScore(0);
    setView("quiz");
  };

  const handleAnswer = (idx: number) => {
    if (selected !== null || !topic) return;
    setSelected(idx);
    const q = QUIZZES[topic.id]?.[quizIdx];
    const correct = !!q && idx === q.ans;
    if (correct) setScore((s) => s + 1);

    setTimeout(() => {
      const total = QUIZZES[topic.id]?.length ?? 0;
      if (quizIdx + 1 < total) {
        setQuizIdx((i) => i + 1);
        setSelected(null);
      } else {
        setProgress((p) => ({
          ...p,
          [topic.id]: Math.round(((score + (correct ? 1 : 0)) / (total || 1)) * 100),
        }));
        setView("result");
      }
    }, 1100);
  };

  const completedCount = Object.values(progress).filter((v) => v >= 50).length;
  const totalTopics = level ? TOPICS[level].length : 0;

  // ─── Render ─────────────────────────────────────────────────────────────────

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(135deg, #0f0f23 0%, #1a1a3e 50%, #0f0f23 100%)", fontFamily: "'Georgia', serif", color: "#e8e8f0" }}>

      {/* Header */}
      <div style={{ background: "rgba(255,255,255,0.04)", borderBottom: "1px solid rgba(255,255,255,0.08)", padding: "14px 20px", display: "flex", alignItems: "center", justifyContent: "space-between", backdropFilter: "blur(12px)", position: "sticky", top: 0, zIndex: 100 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }} onClick={() => { setView("home"); setLevel(null); setTopic(null); }}>
          <div style={{ width: 36, height: 36, borderRadius: 9, background: "linear-gradient(135deg, #6366f1, #8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>∑</div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 15 }}>PreCalc Mastery</div>
            {level && <div style={{ fontSize: 10, color: colors.accent, fontStyle: "italic" }}>{level}</div>}
          </div>
        </div>
        <div style={{ display: "flex", gap: 7, alignItems: "center" }}>
          {syllabusTopics && !syllabusTopics.error && (
            <div onClick={() => setView("syllabus")} style={{ background: "rgba(74,222,128,0.12)", border: "1px solid #4ade80", borderRadius: 7, padding: "5px 10px", fontSize: 11, color: "#4ade80", cursor: "pointer" }}>
              📋 {syllabusTopics.className ?? "Syllabus"}
            </div>
          )}
          {level && view !== "home" && <button onClick={() => setView("topics")} style={navBtn}>📚 Topics</button>}
          {level && <button onClick={() => setView("ai")} style={{ ...navBtn, background: "rgba(99,102,241,0.2)", borderColor: "#6366f1" }}>✦ AI Tutor</button>}
        </div>
      </div>

      <div style={{ maxWidth: 680, margin: "0 auto", padding: "20px 14px" }}>

        {/* ── HOME ── */}
        {view === "home" && (
          <div>
            <div style={{ textAlign: "center", paddingTop: 20, marginBottom: 32 }}>
              <div style={{ fontSize: 56, marginBottom: 6 }}>∫</div>
              <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 6, background: "linear-gradient(135deg,#a78bfa,#6366f1)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>PreCalc Mastery</h1>
              <p style={{ color: "#9ca3af", fontSize: 14, maxWidth: 360, margin: "0 auto" }}>From first variables to teacher-level mastery. Upload your syllabus to personalize everything.</p>
            </div>

            {/* Syllabus Upload */}
            <div
              onClick={() => fileInputRef.current?.click()}
              style={{ background: "rgba(99,102,241,0.07)", border: `2px dashed ${syllabusTopics && !syllabusTopics.error ? "#4ade80" : "rgba(99,102,241,0.4)"}`, borderRadius: 16, padding: "22px 20px", marginBottom: 28, cursor: "pointer", textAlign: "center", transition: "all 0.2s" }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLDivElement).style.background = "rgba(99,102,241,0.13)"; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLDivElement).style.background = "rgba(99,102,241,0.07)"; }}
            >
              <input ref={fileInputRef} type="file" accept=".pdf,.png,.jpg,.jpeg,.txt" style={{ display: "none" }} onChange={handleSyllabusUpload} />
              {syllabusLoading ? (
                <div>
                  <div style={{ fontSize: 28, marginBottom: 6 }}>⏳</div>
                  <div style={{ color: "#8b5cf6", fontWeight: 600 }}>Reading your syllabus…</div>
                  <div style={{ fontSize: 12, color: "#6b7280", marginTop: 4 }}>AI is parsing your class topics</div>
                </div>
              ) : syllabusTopics && !syllabusTopics.error ? (
                <div>
                  <div style={{ fontSize: 28, marginBottom: 6 }}>✅</div>
                  <div style={{ fontWeight: 700, color: "#4ade80", fontSize: 16 }}>{syllabusTopics.className} loaded!</div>
                  <div style={{ fontSize: 13, color: "#9ca3af", marginTop: 4 }}>{syllabusTopics.topics?.length} units · {syllabusName}</div>
                  <div style={{ fontSize: 12, color: "#8b5cf6", marginTop: 6 }} onClick={(e) => { e.stopPropagation(); setView("syllabus"); }}>View your syllabus →</div>
                </div>
              ) : syllabusTopics?.error ? (
                <div>
                  <div style={{ fontSize: 28, marginBottom: 6 }}>⚠️</div>
                  <div style={{ color: "#f87171", fontSize: 14 }}>{syllabusTopics.error}</div>
                  <div style={{ fontSize: 12, color: "#8b5cf6", marginTop: 6 }}>Click to try again</div>
                </div>
              ) : (
                <div>
                  <div style={{ fontSize: 32, marginBottom: 8 }}>📋</div>
                  <div style={{ fontWeight: 700, fontSize: 16, color: "#a78bfa", marginBottom: 4 }}>Upload Your Class Syllabus</div>
                  <div style={{ fontSize: 13, color: "#6b7280" }}>PDF · Image · Text file</div>
                  <div style={{ fontSize: 12, color: "#4b5563", marginTop: 6 }}>AI will read it and customize everything to your exact class</div>
                </div>
              )}
            </div>

            <div style={{ fontSize: 11, color: "#4b5563", textTransform: "uppercase", letterSpacing: 2, marginBottom: 12 }}>Select Your Level</div>
            <div style={{ display: "grid", gap: 12 }}>
              {LEVELS.map((l, idx) => {
                const c = LEVEL_COLORS[l];
                const labels = ["Just starting out", "Building fluency", "Deep understanding", "Conceptual mastery"];
                const icons = ["🌱", "📘", "🔭", "🎓"];
                return (
                  <button key={l}
                    onClick={() => { setLevel(l); setTopic(null); setView("topics"); }}
                    style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 14, padding: "16px 20px", display: "flex", alignItems: "center", justifyContent: "space-between", cursor: "pointer", textAlign: "left", color: "#e8e8f0" }}
                    onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.borderColor = c.accent; (e.currentTarget as HTMLButtonElement).style.background = "rgba(255,255,255,0.08)"; }}
                    onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.borderColor = "rgba(255,255,255,0.1)"; (e.currentTarget as HTMLButtonElement).style.background = "rgba(255,255,255,0.04)"; }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                      <div style={{ fontSize: 26 }}>{icons[idx]}</div>
                      <div>
                        <div style={{ fontSize: 16, fontWeight: 700, color: c.accent }}>{l}</div>
                        <div style={{ fontSize: 12, color: "#9ca3af" }}>{labels[idx]} · {TOPICS[l].length} topics</div>
                      </div>
                    </div>
                    <div style={{ color: "#4b5563" }}>→</div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* ── SYLLABUS VIEW ── */}
        {view === "syllabus" && syllabusTopics && (
          <div>
            <button onClick={() => setView("home")} style={backBtn}>← Home</button>
            <div style={{ marginTop: 18, marginBottom: 22 }}>
              <div style={{ fontSize: 30, marginBottom: 6 }}>📋</div>
              <h2 style={{ fontSize: 22, fontWeight: 700 }}>{syllabusTopics.className ?? "Your Syllabus"}</h2>
              {syllabusTopics.teacher && <div style={{ fontSize: 13, color: "#9ca3af" }}>{syllabusTopics.teacher}</div>}
              <div style={{ fontSize: 12, color: "#4ade80", marginTop: 4 }}>✅ AI Tutor is now customized to your class</div>
            </div>
            <div style={{ display: "grid", gap: 10, marginBottom: 18 }}>
              {syllabusTopics.topics?.map((t: SyllabusUnit, i: number) => (
                <div key={i} style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 13, padding: "14px 16px" }}>
                  <div style={{ fontSize: 10, color: "#6b7280", textTransform: "uppercase", letterSpacing: 1 }}>{t.unit}</div>
                  <div style={{ fontWeight: 700, fontSize: 15, color: "#a78bfa", margin: "3px 0 8px" }}>{t.title}</div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
                    {t.subtopics?.map((s: string, j: number) => (
                      <span key={j} style={{ background: "rgba(99,102,241,0.14)", border: "1px solid rgba(99,102,241,0.28)", borderRadius: 5, padding: "2px 9px", fontSize: 11, color: "#c4b5fd" }}>{s}</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <button onClick={() => setView("ai")} style={{ ...actionBtn, background: "linear-gradient(135deg, #6366f1, #8b5cf6)", width: "100%" }}>✦ Ask AI About My Class</button>
            <div style={{ marginTop: 10, textAlign: "center" }}>
              <span style={{ fontSize: 12, color: "#6b7280", cursor: "pointer" }} onClick={() => fileInputRef.current?.click()}>📎 Upload a different syllabus</span>
              <input ref={hiddenFileRef} type="file" accept=".pdf,.png,.jpg,.jpeg,.txt" style={{ display: "none" }} onChange={handleSyllabusUpload} />
            </div>
          </div>
        )}

        {/* ── TOPICS ── */}
        {view === "topics" && level && (
          <div>
            <button onClick={() => setView("home")} style={backBtn}>← Home</button>
            <h2 style={{ fontSize: 22, fontWeight: 700, marginTop: 12, marginBottom: 4 }}>{level} Topics</h2>
            {syllabusTopics && !syllabusTopics.error && <div style={{ fontSize: 12, color: "#4ade80", marginBottom: 10 }}>✅ Tuned to {syllabusTopics.className}</div>}
            {totalTopics > 0 && (
              <div style={{ marginBottom: 18 }}>
                <div style={{ fontSize: 11, color: "#9ca3af", marginBottom: 4 }}>{completedCount}/{totalTopics} completed</div>
                <div style={{ height: 3, background: "rgba(255,255,255,0.08)", borderRadius: 3 }}>
                  <div style={{ height: "100%", width: `${(completedCount / totalTopics) * 100}%`, background: `linear-gradient(90deg, ${colors.accent}, #6366f1)`, transition: "width 0.5s", borderRadius: 3 }} />
                </div>
              </div>
            )}
            <div style={{ display: "grid", gap: 10 }}>
              {TOPICS[level].map((t: TopicItem) => (
                <button key={t.id}
                  onClick={() => { setTopic(t); setView("detail"); }}
                  style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.09)", borderRadius: 13, padding: "14px 16px", cursor: "pointer", textAlign: "left", color: "#e8e8f0" }}
                  onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.borderColor = colors.accent; (e.currentTarget as HTMLButtonElement).style.background = "rgba(255,255,255,0.08)"; }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.borderColor = "rgba(255,255,255,0.09)"; (e.currentTarget as HTMLButtonElement).style.background = "rgba(255,255,255,0.04)"; }}
                >
                  <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
                    <div style={{ fontSize: 18, minWidth: 30, textAlign: "center", color: colors.accent, paddingTop: 2 }}>{t.icon}</div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, fontSize: 15 }}>{t.title}</div>
                      <div style={{ fontSize: 12, color: "#9ca3af", marginTop: 2 }}>{t.summary}</div>
                    </div>
                    {progress[t.id] !== undefined && (
                      <div style={{ fontSize: 11, color: progress[t.id] >= 50 ? "#4ade80" : "#f59e0b", fontWeight: 700 }}>{progress[t.id]}%</div>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ── DETAIL ── */}
        {view === "detail" && topic && (
          <div>
            <button onClick={() => setView("topics")} style={backBtn}>← Topics</button>
            <div style={{ marginTop: 18, marginBottom: 22 }}>
              <div style={{ fontSize: 34, marginBottom: 6, color: colors.accent }}>{topic.icon}</div>
              <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 6 }}>{topic.title}</h2>
              <p style={{ color: "#9ca3af", lineHeight: 1.7, fontSize: 14 }}>{topic.summary}</p>
            </div>
            <div style={{ background: "rgba(255,255,255,0.04)", borderRadius: 13, padding: "16px 18px", marginBottom: 14 }}>
              <div style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: 2, color: colors.accent, marginBottom: 10 }}>Key Concepts</div>
              {topic.concepts.map((c: string, i: number) => (
                <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: 10, marginBottom: 9 }}>
                  <div style={{ width: 20, height: 20, borderRadius: 50, background: colors.accent, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 700, flexShrink: 0, color: "#fff" }}>{i + 1}</div>
                  <div style={{ fontSize: 14, color: "#d1d5db", lineHeight: 1.5 }}>{c}</div>
                </div>
              ))}
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              {QUIZZES[topic.id] && (
                <button onClick={startQuiz} style={{ ...actionBtn, background: `linear-gradient(135deg, ${colors.accent}, #6366f1)` }}>📝 Take Quiz</button>
              )}
              <button onClick={() => { setChatHistory([]); setView("ai"); }} style={{ ...actionBtn, background: "rgba(99,102,241,0.2)", border: "1px solid #6366f1" }}>✦ Ask AI Tutor</button>
            </div>
          </div>
        )}

        {/* ── QUIZ ── */}
        {view === "quiz" && topic && (() => {
          const questions: QuizQuestion[] = QUIZZES[topic.id] ?? [];
          const q = questions[quizIdx];
          if (!q) return null;
          return (
            <div>
              <button onClick={() => setView("detail")} style={backBtn}>← Back</button>
              <div style={{ marginTop: 18 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 14 }}>
                  <div style={{ fontSize: 12, color: "#9ca3af" }}>Q {quizIdx + 1}/{questions.length}</div>
                  <div style={{ fontSize: 12, color: "#4ade80" }}>Score: {score}</div>
                </div>
                <div style={{ height: 3, background: "rgba(255,255,255,0.08)", borderRadius: 3, marginBottom: 24 }}>
                  <div style={{ height: "100%", width: `${(quizIdx / questions.length) * 100}%`, background: colors.accent, borderRadius: 3 }} />
                </div>
                <div style={{ fontSize: 19, fontWeight: 700, marginBottom: 22, lineHeight: 1.5 }}>{q.q}</div>
                <div style={{ display: "grid", gap: 9 }}>
                  {q.opts.map((opt: string, i: number) => {
                    let bg = "rgba(255,255,255,0.04)";
                    let border = "rgba(255,255,255,0.1)";
                    if (selected !== null) {
                      if (i === q.ans) { bg = "rgba(74,222,128,0.14)"; border = "#4ade80"; }
                      else if (i === selected) { bg = "rgba(248,113,113,0.14)"; border = "#f87171"; }
                    }
                    return (
                      <button key={i} onClick={() => handleAnswer(i)} style={{ background: bg, border: `2px solid ${border}`, borderRadius: 11, padding: "13px 16px", textAlign: "left", cursor: selected !== null ? "default" : "pointer", color: "#e8e8f0", fontSize: 14, transition: "all 0.2s" }}>
                        <span style={{ fontWeight: 700, color: colors.accent, marginRight: 8 }}>{["A","B","C","D"][i]}.</span>{opt}
                      </button>
                    );
                  })}
                </div>
                {selected !== null && (
                  <div style={{ marginTop: 16, background: "rgba(255,255,255,0.04)", borderRadius: 11, padding: "13px 16px", borderLeft: `4px solid ${selected === q.ans ? "#4ade80" : "#f87171"}` }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: selected === q.ans ? "#4ade80" : "#f87171", marginBottom: 3 }}>{selected === q.ans ? "✓ Correct!" : "✗ Incorrect"}</div>
                    <div style={{ fontSize: 13, color: "#d1d5db" }}>{q.exp}</div>
                  </div>
                )}
              </div>
            </div>
          );
        })()}

        {/* ── RESULT ── */}
        {view === "result" && topic && (
          <div style={{ textAlign: "center", paddingTop: 28 }}>
            <div style={{ fontSize: 56, marginBottom: 10 }}>
              {score === (QUIZZES[topic.id]?.length ?? 0) ? "🏆" : score >= (QUIZZES[topic.id]?.length ?? 0) / 2 ? "⭐" : "💪"}
            </div>
            <h2 style={{ fontSize: 26, fontWeight: 700, marginBottom: 4 }}>Quiz Complete!</h2>
            <div style={{ fontSize: 48, fontWeight: 700, color: colors.accent, marginBottom: 6 }}>{score}/{QUIZZES[topic.id]?.length}</div>
            <div style={{ fontSize: 14, color: "#9ca3af", marginBottom: 24 }}>
              {score === (QUIZZES[topic.id]?.length ?? 0)
                ? "Perfect! You've mastered this topic."
                : score >= (QUIZZES[topic.id]?.length ?? 0) / 2
                ? "Good work! Review what you missed."
                : "Keep going — ask the AI tutor for help!"}
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <button onClick={startQuiz} style={{ ...actionBtn, background: `linear-gradient(135deg, ${colors.accent}, #6366f1)` }}>🔄 Retry</button>
              <button onClick={() => { setChatHistory([]); setView("ai"); }} style={{ ...actionBtn, background: "rgba(99,102,241,0.2)", border: "1px solid #6366f1" }}>✦ Ask AI</button>
            </div>
            <button onClick={() => setView("topics")} style={{ ...backBtn, marginTop: 14, display: "block", textAlign: "center" }}>← Back to Topics</button>
          </div>
        )}

        {/* ── AI TUTOR ── */}
        {view === "ai" && (
          <div>
            <button onClick={() => setView(topic ? "detail" : level ? "topics" : "home")} style={backBtn}>← Back</button>
            <div style={{ marginTop: 18, marginBottom: 18 }}>
              <div style={{ fontSize: 24, marginBottom: 3 }}>✦</div>
              <h2 style={{ fontSize: 20, fontWeight: 700 }}>AI Tutor</h2>
              <p style={{ color: "#9ca3af", fontSize: 12 }}>
                {syllabusTopics && !syllabusTopics.error
                  ? `📋 Tuned to ${syllabusTopics.className}${topic ? ` · ${topic.title}` : ""}`
                  : topic ? `Topic: ${topic.title}` : `${level ?? "Pre-Calculus"} level`}
              </p>
            </div>

            {/* Chat history */}
            {chatHistory.length > 0 && (
              <div style={{ marginBottom: 14, maxHeight: 340, overflowY: "auto", display: "flex", flexDirection: "column", gap: 9 }}>
                {chatHistory.map((m: ChatMessage, i: number) => (
                  <div key={i} style={{ alignSelf: m.role === "user" ? "flex-end" : "flex-start", background: m.role === "user" ? "rgba(99,102,241,0.22)" : "rgba(255,255,255,0.05)", border: `1px solid ${m.role === "user" ? "rgba(99,102,241,0.35)" : "rgba(255,255,255,0.07)"}`, borderRadius: 11, padding: "9px 13px", maxWidth: "85%", fontSize: 13, lineHeight: 1.7, color: "#d1d5db", whiteSpace: "pre-wrap" }}>
                    {m.role === "assistant" && <div style={{ fontSize: 10, color: "#8b5cf6", fontWeight: 700, marginBottom: 3 }}>AI TUTOR</div>}
                    {m.content}
                  </div>
                ))}
                {aiLoading && (
                  <div style={{ alignSelf: "flex-start", background: "rgba(255,255,255,0.04)", borderRadius: 11, padding: "9px 13px", fontSize: 12, color: "#6b7280" }}>Thinking…</div>
                )}
              </div>
            )}

            {/* Input */}
            <div style={{ background: "rgba(255,255,255,0.04)", borderRadius: 13, padding: 4, marginBottom: 12 }}>
              <textarea
                value={aiQuestion}
                onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setAiQuestion(e.target.value)}
                onKeyDown={(e: React.KeyboardEvent<HTMLTextAreaElement>) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); askAI(); } }}
                placeholder={syllabusTopics && !syllabusTopics.error ? `Ask about your ${syllabusTopics.className} class…` : "Ask anything about pre-calc…"}
                style={{ width: "100%", minHeight: 74, background: "transparent", border: "none", color: "#e8e8f0", fontSize: 14, padding: "11px 13px", resize: "vertical", outline: "none", fontFamily: "inherit", boxSizing: "border-box" }}
              />
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "3px 7px 7px" }}>
                <span style={{ fontSize: 10, color: "#374151" }}>Enter to send · Shift+Enter for newline</span>
                <button
                  onClick={askAI}
                  disabled={aiLoading || !aiQuestion.trim()}
                  style={{ background: aiLoading || !aiQuestion.trim() ? "rgba(99,102,241,0.25)" : "linear-gradient(135deg, #6366f1, #8b5cf6)", border: "none", borderRadius: 7, padding: "7px 18px", color: "#fff", fontSize: 13, fontWeight: 600, cursor: aiLoading ? "default" : "pointer" }}
                >
                  {aiLoading ? "…" : "Ask →"}
                </button>
              </div>
            </div>

            {/* Suggested prompts */}
            {chatHistory.length === 0 && (
              <div>
                <div style={{ fontSize: 10, color: "#6b7280", marginBottom: 7, textTransform: "uppercase", letterSpacing: 1 }}>Try asking</div>
                {(syllabusTopics && !syllabusTopics.error
                  ? [
                      `What are the most important topics in ${syllabusTopics.className}?`,
                      `Give me a practice problem from ${syllabusTopics.topics?.[0]?.title ?? "Unit 1"}`,
                      `What should I focus on to get an A in this class?`,
                    ]
                  : topic
                  ? [
                      `Explain ${topic.concepts[0]} with a real-world example`,
                      `What mistakes do students make with ${topic.title}?`,
                      `How does ${topic.title} connect to calculus?`,
                    ]
                  : ["What should I study first?", "What's the hardest part of pre-calc?", "Give me a practice problem"]
                ).map((s: string, i: number) => (
                  <button key={i} onClick={() => setAiQuestion(s)} style={{ display: "block", width: "100%", textAlign: "left", background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 9, padding: "9px 13px", marginBottom: 6, color: "#9ca3af", fontSize: 12, cursor: "pointer" }}>
                    💬 {s}
                  </button>
                ))}
              </div>
            )}
            {chatHistory.length > 0 && (
              <button onClick={() => setChatHistory([])} style={{ fontSize: 11, color: "#4b5563", background: "none", border: "none", cursor: "pointer", padding: 0 }}>
                🗑 Clear chat
              </button>
            )}
          </div>
        )}

      </div>
    </div>
  );
}
