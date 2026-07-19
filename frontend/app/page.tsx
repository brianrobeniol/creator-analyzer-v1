"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  BadgeDollarSign,
  BookOpen,
  BrainCircuit,
  Check,
  Clock3,
  Database,
  LogIn,
  Radar,
  Save,
  Sparkles,
  Target,
  UserPlus
} from "lucide-react";
import { analyzeCreator, createUser, getHistory, login } from "@/lib/api";
import type { AuthResponse, Report, SavedProject } from "@/lib/types";

const scoreLabels = {
  brand_score: "Brand",
  growth_score: "Growth",
  business_score: "Business",
  consistency_score: "Consistency",
  ip_score: "IP",
  overall_score: "Overall"
};

export default function Home() {
  const [authMode, setAuthMode] = useState<"login" | "signup">("signup");
  const [auth, setAuth] = useState<AuthResponse | null>(null);
  const [name, setName] = useState("Brian Robeniol");
  const [email, setEmail] = useState("brian@suite06.co");
  const [password, setPassword] = useState("projectsig06");
  const [creatorUrl, setCreatorUrl] = useState("https://www.instagram.com/chisomude/");
  const [report, setReport] = useState<Report | null>(null);
  const [history, setHistory] = useState<SavedProject[]>([]);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const stored = window.localStorage.getItem("project-signal-auth");
    if (stored) {
      const parsed = JSON.parse(stored) as AuthResponse;
      setAuth(parsed);
      void refreshHistory(parsed.access_token);
    }
  }, []);

  const opportunityTone = useMemo(() => {
    const score = report?.opportunity_score ?? 0;
    if (score >= 80) return "High-conviction opportunity";
    if (score >= 65) return "Promising with focused validation";
    return "Early signal, needs more diligence";
  }, [report]);

  async function refreshHistory(token: string) {
    const projects = await getHistory(token);
    setHistory(projects);
  }

  async function handleAuth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsAuthenticating(true);
    try {
      const response =
        authMode === "signup" ? await createUser({ name, email, password }) : await login({ email, password });
      setAuth(response);
      window.localStorage.setItem("project-signal-auth", JSON.stringify(response));
      await refreshHistory(response.access_token);
    } catch (authError) {
      setError(authError instanceof Error ? authError.message : "Authentication failed");
    } finally {
      setIsAuthenticating(false);
    }
  }

  async function handleAnalyze(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!auth) {
      setError("Log in before generating a report.");
      return;
    }
    setError(null);
    setIsAnalyzing(true);
    try {
      const nextReport = await analyzeCreator(creatorUrl, auth.access_token);
      setReport(nextReport);
      await refreshHistory(auth.access_token);
    } catch (analyzeError) {
      setError(analyzeError instanceof Error ? analyzeError.message : "Analysis failed");
    } finally {
      setIsAnalyzing(false);
    }
  }

  function signOut() {
    setAuth(null);
    setReport(null);
    setHistory([]);
    window.localStorage.removeItem("project-signal-auth");
  }

  return (
    <main className="min-h-screen signal-grid">
      <section className="border-b border-ink/10 bg-paper/92">
        <div className="mx-auto flex max-w-7xl flex-col gap-7 px-5 py-6 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="flex items-center gap-3 text-sm font-semibold uppercase tracking-[0.18em] text-signal">
              <Radar size={18} />
              Suite 06 Creator Intelligence
            </div>
            <h1 className="mt-3 text-4xl font-semibold tracking-normal text-ink md:text-6xl">Project Signal</h1>
            <p className="mt-3 max-w-2xl text-base leading-7 text-ink/70 md:text-lg">
              Version 1 turns a creator URL into a structured monetization report with scoring, sponsorship estimates,
              IP potential, and outreach recommendations.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-3 text-sm">
            <Metric icon={<Clock3 size={17} />} label="Target" value="<60 sec" />
            <Metric icon={<Database size={17} />} label="Stack" value="Full-stack" />
            <Metric icon={<BrainCircuit size={17} />} label="Mode" value="AI-ready" />
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-5 px-5 py-6 lg:grid-cols-[360px_1fr]">
        <aside className="space-y-5">
          <section className="rounded-lg border border-ink/10 bg-white p-5 shadow-panel">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold">Access</h2>
              {auth ? (
                <button onClick={signOut} className="text-sm font-medium text-coral">
                  Sign out
                </button>
              ) : null}
            </div>
            {auth ? (
              <div className="rounded-md border border-signal/20 bg-signal/5 p-4">
                <div className="flex items-center gap-2 font-semibold text-signal">
                  <Check size={18} />
                  {auth.user.name}
                </div>
                <p className="mt-1 text-sm text-ink/65">{auth.user.email}</p>
              </div>
            ) : (
              <form onSubmit={handleAuth} className="space-y-3">
                <div className="grid grid-cols-2 rounded-md border border-ink/10 bg-ink/5 p-1">
                  <button
                    type="button"
                    onClick={() => setAuthMode("signup")}
                    className={`flex items-center justify-center gap-2 rounded px-3 py-2 text-sm font-semibold ${
                      authMode === "signup" ? "bg-white text-ink shadow-sm" : "text-ink/55"
                    }`}
                  >
                    <UserPlus size={16} />
                    Sign up
                  </button>
                  <button
                    type="button"
                    onClick={() => setAuthMode("login")}
                    className={`flex items-center justify-center gap-2 rounded px-3 py-2 text-sm font-semibold ${
                      authMode === "login" ? "bg-white text-ink shadow-sm" : "text-ink/55"
                    }`}
                  >
                    <LogIn size={16} />
                    Log in
                  </button>
                </div>
                {authMode === "signup" ? (
                  <Field label="Name" value={name} onChange={setName} autoComplete="name" />
                ) : null}
                <Field label="Email" value={email} onChange={setEmail} autoComplete="email" />
                <Field label="Password" type="password" value={password} onChange={setPassword} autoComplete="current-password" />
                <button
                  disabled={isAuthenticating}
                  className="flex h-11 w-full items-center justify-center gap-2 rounded-md bg-ink px-4 font-semibold text-white disabled:opacity-60"
                >
                  {isAuthenticating ? "Working..." : authMode === "signup" ? "Create account" : "Log in"}
                  <ArrowRight size={17} />
                </button>
              </form>
            )}
          </section>

          <section className="rounded-lg border border-ink/10 bg-white p-5 shadow-panel">
            <div className="mb-4 flex items-center gap-2">
              <Sparkles className="text-saffron" size={19} />
              <h2 className="text-lg font-semibold">Creator Intake</h2>
            </div>
            <form onSubmit={handleAnalyze} className="space-y-3">
              <label className="block">
                <span className="mb-1 block text-sm font-semibold text-ink/70">Creator URL</span>
                <input
                  value={creatorUrl}
                  onChange={(event) => setCreatorUrl(event.target.value)}
                  placeholder="Instagram, TikTok, YouTube, or website"
                  className="h-12 w-full rounded-md border border-ink/15 bg-white px-3 outline-none transition focus:border-signal focus:ring-4 focus:ring-signal/10"
                />
              </label>
              <button
                disabled={isAnalyzing || !auth}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-md bg-signal px-4 font-semibold text-white disabled:opacity-50"
              >
                {isAnalyzing ? "Generating report..." : "Analyze creator"}
                <Target size={17} />
              </button>
            </form>
            {error ? <p className="mt-3 rounded-md bg-coral/10 px-3 py-2 text-sm text-coral">{error}</p> : null}
          </section>

          <section className="rounded-lg border border-ink/10 bg-white p-5 shadow-panel">
            <div className="mb-3 flex items-center gap-2">
              <Save size={18} className="text-signal" />
              <h2 className="text-lg font-semibold">Saved Reports</h2>
            </div>
            <div className="space-y-2">
              {history.length ? (
                history.map((project) => (
                  <button
                    key={project.id}
                    onClick={() => setReport(project.report)}
                    className="w-full rounded-md border border-ink/10 p-3 text-left transition hover:border-signal/40 hover:bg-signal/5"
                  >
                    <div className="font-semibold">{project.report.creator.username}</div>
                    <div className="text-sm text-ink/60">
                      {project.report.creator.platform} · {project.report.opportunity_score}/100
                    </div>
                  </button>
                ))
              ) : (
                <p className="text-sm leading-6 text-ink/60">Generated reports will appear here after analysis.</p>
              )}
            </div>
          </section>
        </aside>

        <section className="min-h-[720px] rounded-lg border border-ink/10 bg-white shadow-panel">
          {report ? (
            <ReportView report={report} opportunityTone={opportunityTone} />
          ) : (
            <div className="flex min-h-[720px] flex-col items-center justify-center p-8 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-signal/10 text-signal">
                <Radar size={30} />
              </div>
              <h2 className="mt-5 text-2xl font-semibold">Ready for signal.</h2>
              <p className="mt-2 max-w-md leading-7 text-ink/65">
                Log in, paste a creator URL, and Project Signal will generate the Version 1 Creator Monetization
                Analyzer report.
              </p>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

function ReportView({ report, opportunityTone }: { report: Report; opportunityTone: string }) {
  const scoreEntries = Object.entries(report.analysis.score_breakdown) as [keyof typeof scoreLabels, number][];
  return (
    <div className="p-5 md:p-7">
      <div className="flex flex-col gap-5 border-b border-ink/10 pb-6 md:flex-row md:items-start md:justify-between">
        <div>
          <div className="text-sm font-semibold uppercase tracking-[0.18em] text-signal">{report.creator.platform}</div>
          <h2 className="mt-2 text-3xl font-semibold">{report.creator.username}</h2>
          <p className="mt-2 max-w-2xl leading-7 text-ink/65">{report.creator.bio}</p>
        </div>
        <div className="rounded-lg border border-signal/20 bg-signal/5 p-5 text-center">
          <div className="text-5xl font-semibold text-signal">{report.opportunity_score}</div>
          <div className="mt-1 text-sm font-semibold text-ink/70">Opportunity Score</div>
          <div className="mt-2 text-xs uppercase tracking-[0.14em] text-signal">{opportunityTone}</div>
        </div>
      </div>

      <div className="grid gap-4 py-5 md:grid-cols-3">
        <Metric icon={<Radar size={17} />} label="Followers" value={formatNumber(report.creator.followers)} />
        <Metric icon={<Target size={17} />} label="Engagement" value={`${report.creator.engagement ?? "N/A"}%`} />
        <Metric icon={<BadgeDollarSign size={17} />} label="Category" value={report.creator.category ?? "Unknown"} />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <TextPanel title="Creator Summary" body={report.analysis.creator_summary} />
        <TextPanel title="Audience Analysis" body={report.analysis.audience_analysis} />
        <TextPanel title="Brand Analysis" body={report.analysis.brand_analysis} />
        <section className="rounded-lg border border-ink/10 p-5">
          <h3 className="mb-4 text-lg font-semibold">Score Breakdown</h3>
          <div className="space-y-3">
            {scoreEntries.map(([key, value]) => (
              <ScoreBar key={key} label={scoreLabels[key]} value={value} />
            ))}
          </div>
        </section>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <section className="rounded-lg border border-ink/10 p-5">
          <div className="mb-4 flex items-center gap-2">
            <BadgeDollarSign size={18} className="text-coral" />
            <h3 className="text-lg font-semibold">Sponsorship Estimate</h3>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {Object.entries(report.analysis.sponsorship_estimate).map(([key, value]) => (
              <div key={key} className="rounded-md bg-ink/5 p-3">
                <div className="text-xs font-semibold uppercase tracking-[0.12em] text-ink/50">{key.replaceAll("_", " ")}</div>
                <div className="mt-1 font-semibold">{value}</div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-lg border border-ink/10 p-5">
          <div className="mb-4 flex items-center gap-2">
            <BookOpen size={18} className="text-saffron" />
            <h3 className="text-lg font-semibold">Long-form IP Score</h3>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {Object.entries(report.analysis.long_form_ip_score).map(([key, value]) => (
              <ScoreBar key={key} label={key} value={value} compact />
            ))}
          </div>
        </section>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <ListPanel title="Monetization Recommendations" items={report.analysis.monetization_recommendations} />
        <section className="rounded-lg border border-ink/10 p-5">
          <h3 className="text-lg font-semibold">Outreach Strategy</h3>
          <p className="mt-3 rounded-md bg-signal/5 p-3 leading-7 text-ink/75">
            {report.analysis.outreach_strategy.conversation_starter}
          </p>
          <ListPanel title="Partnership Ideas" items={report.analysis.outreach_strategy.partnership_ideas} embedded />
          <ListPanel title="Collaboration Suggestions" items={report.analysis.outreach_strategy.collaboration_suggestions} embedded />
        </section>
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
  autoComplete
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  autoComplete?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-semibold text-ink/70">{label}</span>
      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        autoComplete={autoComplete}
        className="h-11 w-full rounded-md border border-ink/15 bg-white px-3 outline-none transition focus:border-signal focus:ring-4 focus:ring-signal/10"
      />
    </label>
  );
}

function Metric({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-lg border border-ink/10 bg-white/80 p-4">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-ink/50">
        {icon}
        {label}
      </div>
      <div className="mt-2 text-lg font-semibold">{value}</div>
    </div>
  );
}

function TextPanel({ title, body }: { title: string; body: string }) {
  return (
    <section className="rounded-lg border border-ink/10 p-5">
      <h3 className="text-lg font-semibold">{title}</h3>
      <p className="mt-3 leading-7 text-ink/70">{body}</p>
    </section>
  );
}

function ListPanel({ title, items, embedded = false }: { title: string; items: string[]; embedded?: boolean }) {
  return (
    <section className={embedded ? "mt-4" : "rounded-lg border border-ink/10 p-5"}>
      <h3 className={embedded ? "text-sm font-semibold uppercase tracking-[0.14em] text-ink/55" : "text-lg font-semibold"}>
        {title}
      </h3>
      <div className="mt-3 space-y-2">
        {items.map((item) => (
          <div key={item} className="flex gap-2 rounded-md bg-ink/5 p-3 text-sm leading-6 text-ink/75">
            <Check size={16} className="mt-1 shrink-0 text-signal" />
            <span>{item}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

function ScoreBar({ label, value, compact = false }: { label: string; value: number; compact?: boolean }) {
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-sm">
        <span className="font-semibold capitalize">{label.replaceAll("_", " ")}</span>
        <span className="text-ink/60">{value}</span>
      </div>
      <div className={`w-full overflow-hidden rounded-full bg-ink/10 ${compact ? "h-2" : "h-3"}`}>
        <div className="h-full rounded-full bg-signal" style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

function formatNumber(value?: number | null) {
  if (value === null || value === undefined) return "N/A";
  return new Intl.NumberFormat("en", { notation: "compact" }).format(value);
}

