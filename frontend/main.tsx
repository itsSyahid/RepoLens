import React, { useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import { motion } from "framer-motion";
import {
  Sun,
  Moon,
  ArrowRight,
  Play,
  Menu,
  LayoutDashboard,
  FolderTree,
  ChartPie,
  GitCommitHorizontal,
  BookOpen,
  HeartPulse,
  Lightbulb,
  Columns2,
  Settings,
  Contact,
  Link2,
  Command,
  ArrowUpRight,
  X,
  GitBranch,
  Search,
  ChevronRight,
} from "lucide-react";
import { analyze, stages, review, type Repo } from "./model";
import { demo } from "./demo";
import {
  Overview,
  Languages,
  Explorer,
  ActivityPage,
  Findings,
  Comparison,
  link,
  copy,
  toast,
} from "./views";
import "@fontsource-variable/inter";
import "@fontsource-variable/jetbrains-mono";
import "./style.css";
const pages = [
  "Overview",
  "Codebase Explorer",
  "Language Analytics",
  "Commit Activity",
  "Documentation",
  "Project Health",
  "Insights",
  "Compare Repositories",
  "Settings",
  "Recruiter View",
];
const icons = [
  LayoutDashboard,
  FolderTree,
  ChartPie,
  GitCommitHorizontal,
  BookOpen,
  HeartPulse,
  Lightbulb,
  Columns2,
  Settings,
  Contact,
];
function Wave() {
  return (
    <svg
      className="wave"
      viewBox="0 0 1440 520"
      preserveAspectRatio="none"
      aria-hidden
    >
      <defs>
        <linearGradient id="flow">
          <stop stopColor="#338dff" />
          <stop offset=".43" stopColor="#266bff" stopOpacity="0" />
          <stop offset=".56" stopColor="#665aff" stopOpacity="0" />
          <stop offset="1" stopColor="#9663fa" />
        </linearGradient>
      </defs>
      {Array.from({ length: 40 }, (_, i) => (
        <path
          key={i}
          d={
            "M -40 " +
            (180 + i * 6) +
            " C 220 " +
            (155 + i * 8) +
            " 260 " +
            (575 - i * 5) +
            " 700 400 S 1200 " +
            (40 + i * 11) +
            " 1500 " +
            (200 + i * 4)
          }
          stroke="url(#flow)"
          strokeWidth=".85"
          opacity=".48"
          fill="none"
        />
      ))}
    </svg>
  );
}
function useTheme() {
  const [light, set] = useState(localStorage.theme === "light");
  useEffect(() => {
    document.documentElement.classList.toggle("light", light);
    localStorage.theme = light ? "light" : "dark";
  }, [light]);
  return (
    <button aria-label="Toggle theme" onClick={() => set(!light)}>
      {light ? <Moon /> : <Sun />}
    </button>
  );
}
function App() {
  const [r, set] = useState<Repo>(),
    [b, compare] = useState<Repo>(),
    [page, go] = useState(0),
    [stage, progress] = useState(-1),
    [err, error] = useState(""),
    [menu, toggle] = useState(false),
    [message, say] = useState(""),
    [filter, search] = useState(""),
    [history, recent] = useState<string[]>(
      JSON.parse(localStorage.recent || "[]"),
    );
  const dialog = useRef<HTMLDialogElement>(null),
    theme = useTheme();
  function nav(i: number) {
    go(i);
    toggle(false);
    dialog.current?.close();
    error("");
    window.scrollTo(0, 0);
  }
  function show(x?: Repo) {
    set(x);
    nav(0);
    compare(undefined);
    window.history.replaceState(
      null,
      "",
      location.pathname + (x ? "?repo=" + (x.demo ? "demo" : x.full_name) : ""),
    );
  }
  async function run(id: string, second = false) {
    if (stage >= 0) return;
    dialog.current?.close();
    error("");
    try {
      const x = id === "demo" ? demo : await analyze(id, progress);
      if (second) compare(x);
      else show(x);
      if (!x.demo) {
        const h = [
          x.full_name,
          ...history.filter((y) => y !== x.full_name),
        ].slice(0, 6);
        recent(h);
        localStorage.recent = JSON.stringify(h);
      }
    } catch (e) {
      error((e as Error).message);
    } finally {
      progress(-1);
    }
  }
  function palette() {
    search("");
    dialog.current?.showModal();
  }
  useEffect(() => {
    const id = new URLSearchParams(location.search).get("repo");
    if (id) run(id);
    const key = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        palette();
      }
      if (e.key === "Escape") toggle(false);
    };
    let t: number;
    const handler = (e: Event) => {
      say((e as CustomEvent).detail);
      clearTimeout(t);
      t = window.setTimeout(() => say(""), 3000);
    };
    window.addEventListener("keydown", key);
    window.addEventListener("toast", handler);
    return () => {
      window.removeEventListener("keydown", key);
      window.removeEventListener("toast", handler);
    };
  }, []);
  const brand = (
    <button className="brand" onClick={() => show()}>
      <svg
        aria-hidden="true"
        width="0"
        height="0"
        style={{ position: "absolute" }}
      >
        <defs>
          <filter id="brand-contrast" colorInterpolationFilters="sRGB">
            <feColorMatrix
              type="matrix"
              values="1.04 0 -1.04 0 1.07  0.65 0 -0.65 0 1.045  0 0 0 0 1  0 0 0 1 0"
            />
          </filter>
        </defs>
      </svg>
      <img src="/ui/repolens.png" alt="RepoLens" />
    </button>
  );
  const form = (second = false) => (
    <form
      className="analyze"
      onSubmit={(e) => {
        e.preventDefault();
        run(String(new FormData(e.currentTarget).get("repo")), second);
      }}
    >
      <GitBranch />
      <input
        name="repo"
        required
        aria-label="GitHub repository"
        placeholder={
          second ? "owner/repository" : "https://github.com/itsSyahid/Flipplay"
        }
      />
      <button className="primary" disabled={stage >= 0}>
        {second ? "Compare" : "Analyze Repository"}
        <ArrowRight />
      </button>
    </form>
  );
  const recentList = history.map((x) => (
    <button key={x} onClick={() => run(x)}>
      {x}
    </button>
  ));
  const links = pages.map((p, i) => {
    const Icon = icons[i];
    return (
      <button
        className={i === page ? "active" : ""}
        key={i}
        onClick={() => nav(i)}
      >
        <Icon />
        {p}
      </button>
    );
  });
  const notice = err && <p role="alert">{err}</p>;
  const footer = (
    <footer>
      RepoLens — Built for curious developers.
      <small>
        Designed and developed by{" "}
        <a href="https://github.com/itsSyahid">Syahid Abdurrahman ↗</a>
      </small>
    </footer>
  );
  const explore = <button onClick={() => show(demo)}>Explore Demo</button>;
  const intro = (
    <header>
      {brand}
      <nav>
        <a href="#features">Features</a>
        <a href="#how">How it works</a>
        {explore}
      </nav>
      {theme}
      <button
        className="primary"
        onClick={() =>
          document.querySelector<HTMLInputElement>(".analyze input")?.focus()
        }
      >
        Analyze repository <ArrowUpRight />
      </button>
    </header>
  );
  return (
    <>
      {!r ? (
        <>
          {intro}
          <main className="landing">
            <Wave />
            <div className="hero">
              <span className="badge">
                <span />
                See beyond the code.
              </span>
              <h1>
                Understand Any
                <br />
                <em>Repository.</em>
              </h1>
              <p>
                Turn GitHub repositories into actionable insights. Explore code
                structure, documentation, development activity, and project
                health in one powerful dashboard.
              </p>
              {form()}
              {notice}
              <button className="demo" onClick={() => show(demo)}>
                <Play />
                Explore Demo <ChevronRight />
              </button>
            </div>
            <div className="preview">
              <div className="previewbar">
                <i />
                <i />
                <i />
                <b>
                  <GitBranch />
                  studio / orbit
                </b>
                <span>Simulated demo</span>
              </div>
              <Overview r={demo} />
            </div>
            {history.length > 0 && (
              <section>Recent analyses {recentList}</section>
            )}
            <div id="features">
              <h2>Features</h2>
              <div className="grid md:grid-cols-3 gap-4">
                {[1, 3, 5].map((n, i) => {
                  const Icon = icons[n];
                  return (
                    <section key={i}>
                      <h3>
                        <Icon />
                        {pages[n]}
                      </h3>
                      <p>
                        {
                          [
                            "Browse files and inspect manifests without cloning.",
                            "Trace development patterns and contributions over time.",
                            "See how documentation, maintenance and testing shape the score.",
                          ][i]
                        }
                      </p>
                    </section>
                  );
                })}
              </div>
            </div>
            <section id="how">
              <h2>How it works</h2>
              <p>
                1. Paste a public GitHub URL.　 2. Review the analysis.　 3.
                Share your report.
              </p>
              {explore}
            </section>
            {footer}
          </main>
        </>
      ) : (
        <div className="workspace">
          <aside className={menu ? "open" : ""}>
            {brand}
            {links}
            <button onClick={() => show()}>+ New analysis</button>
          </aside>
          <main>
            <header>
              <button
                className="mobile"
                onClick={() => toggle(!menu)}
                aria-label="Menu"
              >
                {menu ? <X /> : <Menu />}
              </button>
              <b>{pages[page]}</b>
              <button onClick={palette}>
                <Command />
                Ctrl K
              </button>
              {theme}
              <button
                aria-label="Copy link"
                onClick={() => copy(location.href)}
              >
                <Link2 />
              </button>
            </header>
            <motion.article
              key={page + r.full_name}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <h2>{r.full_name}</h2>
              <small>
                Public · Updated {r.updated_at.slice(0, 10)}{" "}
                {r.archived && " · Archived"}
              </small>
              <p>{r.description}</p>
              {r.demo ? (
                <strong className="label">Simulated demo · sample data</strong>
              ) : (
                <a href={link(r)}>View on GitHub ↗</a>
              )}
              {r.homepage && /^https?:\/\//i.test(r.homepage) && (
                <a href={r.homepage}>　Project website ↗</a>
              )}
              {r.partial && (
                <p role="alert">
                  Partial file tree. File indicators and scores may be
                  incomplete.
                </p>
              )}
              {notice}
              {page === 0 ? (
                <Overview r={r} />
              ) : page === 1 ? (
                <Explorer r={r} />
              ) : page === 2 ? (
                <section>
                  <Languages r={r} />
                </section>
              ) : page === 3 ? (
                <ActivityPage r={r} />
              ) : page < 7 ? (
                <>
                  <Findings r={r} page={page} />
                  {page === 5 && <Findings r={r} page={6} />}
                </>
              ) : page === 7 ? (
                <>
                  {form(true)}
                  {b && <Comparison r={r} b={b} />}
                </>
              ) : page === 8 ? (
                <section>
                  Theme {theme}
                  <h3>Recent analyses</h3>
                  {recentList}
                  <button
                    onClick={() => {
                      localStorage.recent = "[]";
                      recent([]);
                    }}
                  >
                    Clear history
                  </button>
                </section>
              ) : (
                <>
                  <button className="primary" onClick={() => window.print()}>
                    Export report to PDF
                  </button>
                  <section>
                    <h3>Technology & activity</h3>
                    {Object.keys(r.languages).join(" · ")}
                    <p>
                      {r.activity.items.length}
                      {r.activity.more && "+"} commits in 90 days ·{" "}
                      {r.contributors} contributors
                    </p>
                    Documentation · {review(r).count}/{review(r).verified}{" "}
                    verified checks present
                  </section>
                  <Findings r={r} page={6} />
                </>
              )}
              <small className="mt-6">
                Default branch · {r.default_branch}.{" "}
                {r.activity.more &&
                  "Overview includes the latest 100 commits only. "}
                {r.issues === null &&
                  "Open issue count unavailable from GitHub search. "}
                Indicators use file names, metadata and README keywords. They
                cannot establish code quality, security or developer ability.
              </small>
            </motion.article>
            {footer}
          </main>
        </div>
      )}
      <dialog ref={dialog}>
        <button className="float-right" onClick={() => dialog.current?.close()}>
          <X />
        </button>
        <h3>
          <Search />
          Commands
        </h3>
        <input
          autoFocus
          placeholder="Find a command"
          value={filter}
          onChange={(e) => search(e.target.value)}
        />
        {r
          ? links.filter((_, i) =>
              pages[i].toLowerCase().includes(filter.toLowerCase()),
            )
          : explore}
        <button onClick={() => show()}>New analysis</button>
        {recentList}
      </dialog>
      {stage >= 0 && (
        <div className="loading" role="status">
          <section>
            {stages[stage]}…<progress value={stage} max={6} />
            <div className="animate-pulse h-20 rounded-xl bg-slate-500/20" />
          </section>
        </div>
      )}
      {message && (
        <section className="toast" role="status">
          {message}
        </section>
      )}
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
