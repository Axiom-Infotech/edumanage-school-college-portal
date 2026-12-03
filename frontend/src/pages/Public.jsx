import { Link, useNavigate, useSearchParams, useLocation } from "react-router-dom";
import { useState } from "react";
import {
  GraduationCap,
  Users,
  BookOpen,
  ShieldCheck,
  HeartHandshake,
  CheckCircle2,
  CalendarDays,
  Mail,
  School,
  MessageSquare,
  Wallet,
} from "lucide-react";
import { Helmet } from "react-helmet-async";
import toast from "react-hot-toast";
import { AuthForm } from "../components/Forms";
import { useAuth } from "../context/AuthContext";
import { api, message } from "../services/api";
import { Logo, Badge } from "../workspace/UI";
export const Brand = Logo;
const portals = [
  [
    "ADMIN",
    ShieldCheck,
    "Administration",
    "A clear view of your entire campus.",
  ],
  ["TEACHER", BookOpen, "Teachers", "More time for teaching. Less paperwork."],
  [
    "STUDENT",
    GraduationCap,
    "Students",
    "Your learning journey, in one place.",
  ],
  ["PARENT", HeartHandshake, "Parents", "Stay close to every school day."],
];
export function PublicPage({ page = "home" }) {
  return (
    <div className="public-site">
      <Helmet>
        <title>EduManage · A better school day, together</title>
      </Helmet>
      <nav className="site-nav">
        <Link to="/">
          <Logo />
        </Link>
        <div>
          <Link to="/about">About</Link>
          <Link to="/features">Features</Link>
          <Link to="/contact">Contact</Link>
          <Link className="button primary" to="/login">
            Open your portal
          </Link>
        </div>
      </nav>
      {page === "home" ? (
        <>
          <section className="site-hero">
            <div>
              <Badge tone="purple">A CAMPUS THAT FEELS CONNECTED</Badge>
              <h1>
                Better school days.
                <br />
                <em>Built together.</em>
              </h1>
              <p>
                One welcoming place for students, teachers, families and
                administrators. Less time finding information. More time for
                what matters.
              </p>
              <div className="actions">
                <Link className="button primary large" to="/login">
                  Find your workspace
                </Link>
                <Link className="button large" to="/features">
                  Explore EduManage
                </Link>
              </div>
              <div className="hero-trust">
                <CheckCircle2 size={18} /> Connected records{" "}
                <CheckCircle2 size={18} /> Dedicated portals
              </div>
            </div>
            <div className="hero-campus" aria-hidden="true">
              <div className="illustration-caption">
                <span className="action-icon tone-0">
                  <School size={25} />
                </span>
                <div>
                  <strong>A good place to grow.</strong>
                  <small>Your campus, thoughtfully connected.</small>
                </div>
              </div>
              <div className="school-building">
                <span className="school-roof" />
                <div className="school-center">
                  <GraduationCap size={40} />
                  <div className="school-door" />
                </div>
                {Array.from({ length: 8 }, (_, i) => (
                  <span className={"school-window window-" + i} key={i} />
                ))}
              </div>
              <span className="school-tree tree-left" />
              <span className="school-tree tree-right" />
              <div className="floating-message">
                <CheckCircle2 size={22} />
                <div>
                  <strong>Everyone, in the loop.</strong>
                  <small>One thoughtful academic workspace.</small>
                </div>
              </div>
            </div>
          </section>
          <section className="portal-section">
            <div className="section-title">
              <span className="eyebrow">
                DIFFERENT ROLES. ONE CONNECTED CAMPUS.
              </span>
              <h2>Your day, your workspace.</h2>
              <p>Designed around the people who make a school.</p>
            </div>
            <div className="portal-grid">
              {portals.map(([role, Icon, title, description], i) => (
                <Link
                  to={"/login?portal=" + role}
                  className="portal-card"
                  key={role}
                >
                  <span className={"action-icon tone-" + i}>
                    <Icon size={27} />
                  </span>
                  <h3>{title}</h3>
                  <p>{description}</p>
                  <span className="inline-link">
                    Open {title.toLowerCase()} portal
                  </span>
                </Link>
              ))}
            </div>
          </section>
          <section className="site-feature-band">
            <div>
              <span className="eyebrow">A LITTLE LESS COMPLICATED</span>
              <h2>
                From the morning register
                <br />
                to the next big milestone.
              </h2>
            </div>
            <div>
              <p>
                Attendance, assignments, results, fees and announcements stay
                connected. Students see their next steps. Teachers can focus on
                their classes. Parents stay informed.
              </p>
              <Link className="button" to="/features">
                See what’s included
              </Link>
            </div>
          </section>
        </>
      ) : page === "features" ? (
        <section className="content-section">
          <div className="section-title">
            <span className="eyebrow">
              PURPOSEFUL TOOLS FOR REAL SCHOOL DAYS
            </span>
            <h1>Everything connects.</h1>
            <p>Simple workflows, with one shared database behind them.</p>
          </div>
          <div className="portal-grid feature-cards">
            {[
              [
                Users,
                "People & academics",
                "Manage student, teacher and parent profiles, classes, subjects, sections, enrolments and academic years.",
              ],
              [
                CalendarDays,
                "Attendance & assessment",
                "Mark a class register, schedule exams and share student results.",
              ],
              [
                BookOpen,
                "Assignments & feedback",
                "Teachers set tasks, students submit answers, and feedback stays with the work.",
              ],
              [
                Wallet,
                "Fees & payment records",
                "See fee balances, record payments and review receipts.",
              ],
              [
                MessageSquare,
                "Campus communication",
                "Keep everyone informed with announcements and in-app notifications.",
              ],
              [
                ShieldCheck,
                "A portal for each person",
                "Server-side permissions keep parents linked to their own children and teachers to their assigned classes.",
              ],
            ].map(([Icon, t, d]) => (
              <article className="portal-card" key={t}>
                <span className="action-icon tone-0">
                  <Icon size={26} />
                </span>
                <h3>{t}</h3>
                <p>{d}</p>
              </article>
            ))}
          </div>
        </section>
      ) : page === "about" ? (
        <section className="content-section narrow">
          <Badge tone="purple">EDUCATION, WITH PEOPLE AT THE CENTRE</Badge>
          <h1>
            A thoughtful space
            <br />
            for every school day.
          </h1>
          <p>
            EduManage by AXIOM INFOTECH brings academic administration,
            classroom activities and family communication into one connected
            platform.
          </p>
          <p>
            Each institution has its own installation and database.
            Administrators set up the campus, teachers work with their assigned
            classes, students follow their learning, and parents see their
            linked children’s progress.
          </p>
          <Link className="button primary" to="/login">
            Explore your portal
          </Link>
        </section>
      ) : (
        <section className="content-section narrow">
          <Badge tone="purple">LET’S BUILD BETTER SCHOOL DAYS</Badge>
          <h1>
            Your campus.
            <br />
            Your next chapter.
          </h1>
          <p>
            Talk to AXIOM INFOTECH about a demonstration, institution setup,
            branding and onboarding.
          </p>
          <a className="contact-tile" href="mailto:connect@axiom-infotech.com">
            <Mail size={28} />
            <div>
              <small>Speak with our team</small>
              <strong>connect@axiom-infotech.com</strong>
            </div>
          </a>
          <a
            className="button primary"
            href="https://axiom-infotech.com"
            target="_blank"
            rel="noreferrer"
          >
            Visit AXIOM INFOTECH
          </a>
        </section>
      )}
      <footer className="site-footer">
        <Logo />
        <span>Better school days, together.</span>
        <span>Built by AXIOM INFOTECH</span>
      </footer>
    </div>
  );
}
export function LoginPage({ registerMode = false }) {
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const accessRequest = !registerMode ? location.state?.accessRequest : null;
  const [query] = useSearchParams();
  const [role, setRole] = useState(query.get("portal") || "STUDENT"),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  async function submit(values) {
    setBusy(true);
    setError("");
    try {
      if (registerMode) {
        await api.post("/auth/register", values);
        navigate("/login", { replace: true, state: { accessRequest: { name: values.name.trim(), email: values.email.trim().toLowerCase() } } });
      } else {
        await login(values);
        navigate("/app");
      }
    } catch (e) {
      setError(message(e));
    } finally {
      setBusy(false);
    }
  }
  const selected = portals.find((p) => p[0] === role) || portals[2];
  return (
    <main className="login-screen">
      <Helmet>
        <title>
          {registerMode ? "Request campus access" : "Welcome to your campus"} ·
          EduManage
        </title>
      </Helmet>
      <aside className="login-story">
        <Link to="/">
          <Logo />
        </Link>
        <div>
          <Badge tone="light">A LITTLE MORE CONNECTED</Badge>
          <h1>
            Every learner.
            <br />
            Every milestone.
            <br />
            <em>Everyone, together.</em>
          </h1>
          <p>
            Welcome to a school day with less complexity and more possibility.
          </p>
          <div className="login-school">
            <School size={104} />
            <span className="orbit-one" />
            <span className="orbit-two" />
            <div>
              <BookOpen size={25} />
              <span>Good things grow here.</span>
            </div>
          </div>
        </div>
        <span className="login-credit">EDUMANAGE BY AXIOM INFOTECH</span>
      </aside>
      <section className="login-form-area">
        <div className="login-form-box">
          <span className="eyebrow">YOUR CONNECTED CAMPUS</span>
          <h2>{registerMode ? "Start your journey." : "Welcome back."}</h2>
          <p>
            {registerMode
              ? "Request a student account. Your institution will review and activate it."
              : "Choose your workspace and sign in with your institution account."}
          </p>
          {!registerMode && (
            <div className="portal-picker" aria-label="Choose your portal">
              {portals.map(([r, Icon, t]) => (
                <button
                  type="button"
                  key={r}
                  className={role === r ? "selected" : ""}
                  onClick={() => setRole(r)}
                >
                  <Icon size={20} />
                  <span>{r === "ADMIN" ? "Admin" : t}</span>
                </button>
              ))}
            </div>
          )}
          {error && (
            <div className="form-error" role="alert">
              {error}
            </div>
          )}
          {accessRequest && (
            <div className="success-box" role="status">
              <CheckCircle2 size={26} />
              <div>
                <strong>Access request sent</strong>
                <p>{accessRequest.name}, your student account is awaiting administrator approval.</p>
                <p><strong>Login email:</strong> {accessRequest.email}</p>
                <p>Use the password you just created. You can sign in once your administrator activates your account.</p>
              </div>
            </div>
          )}
          <AuthForm
            key={registerMode ? "register" : "login-" + (accessRequest?.email || "")}
            registerMode={registerMode}
            initialEmail={accessRequest?.email || ""}
            onSubmit={submit}
            busy={busy}
          />
          <p className="login-help">
            {registerMode
              ? "Already part of your campus?"
              : "New to your institution?"}{" "}
            <Link to={registerMode ? "/login" : "/register"}>
              {registerMode ? "Sign in" : "Request access"}
            </Link>
          </p>
          {!registerMode &&
            import.meta.env.VITE_SHOW_DEMO_LOGINS === "true" && (
              <div className="demo-area">
                <span>EXPLORE WITH FICTIONAL DEMO DATA</span>
                <div>
                  {portals.map(([r, Icon, t]) => (
                    <button
                      key={r}
                      disabled={busy}
                      onClick={() => {
                        setRole(r);
                        submit({
                          email: r.toLowerCase() + "@edumanage.demo",
                          password: "EduDemo@2026",
                        });
                      }}
                    >
                      {r === "ADMIN"
                        ? "Try Admin"
                        : "Try " + r[0] + r.slice(1).toLowerCase()}
                    </button>
                  ))}
                </div>
                <small>
                  These demonstration accounts share fictional data only.
                </small>
              </div>
            )}
          <Link className="back-home" to="/">
            Back to home
          </Link>
          <small className="account-help">
            Trouble signing in? Contact your institution administrator.
          </small>
        </div>
      </section>
    </main>
  );
}
