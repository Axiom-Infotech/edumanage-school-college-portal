import { useEffect, useRef } from "react";
import { X, Inbox, GraduationCap, LoaderCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
export function Logo() {
  return (
    <span className="new-logo">
      <span>
        <GraduationCap size={26} />
      </span>
      <b>
        EduManage<span>.</span>
      </b>
    </span>
  );
}
export function PageTitle({ kicker, title, description, action }) {
  return (
    <>
      <Helmet>
        <title>{title} · EduManage</title>
      </Helmet>
      <div className="page-title">
        <div>
          {kicker && <span className="eyebrow">{kicker}</span>}
          <h1>{title}</h1>
          {description && <p>{description}</p>}
        </div>
        {action && <div className="actions">{action}</div>}
      </div>
    </>
  );
}
export function Button({ children, variant = "", className = "", ...props }) {
  return (
    <button className={"button " + variant + " " + className} {...props}>
      {children}
    </button>
  );
}
export function Badge({ children, tone = "neutral" }) {
  return <span className={"pill " + tone}>{children}</span>;
}
export function Empty({
  title = "Nothing here yet",
  text = "New information will appear here when your institution adds it.",
  action,
}) {
  return (
    <div className="blank-state">
      <span>
        <Inbox size={27} />
      </span>
      <h3>{title}</h3>
      <p>{text}</p>
      {action}
    </div>
  );
}
export function Modal({ title, description, children, onClose, wide = false }) {
  const ref = useRef(null);
  useEffect(() => {
    const previous = document.activeElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    ref.current?.focus();
    const key = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab") {
        const focusable = [
          ...ref.current.querySelectorAll(
            "button:not(:disabled),input:not(:disabled),select:not(:disabled),textarea:not(:disabled),a[href]",
          ),
        ].filter((x) => x.offsetParent !== null);
        if (!focusable.length) return;
        const first = focusable[0],
          last = focusable.at(-1);
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", key);
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener("keydown", key);
      previous?.focus();
    };
  }, []);
  return (
    <div
      className="dialog-overlay"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <section
        ref={ref}
        tabIndex={-1}
        className={"dialog " + (wide ? "wide" : "")}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <header>
          <div>
            <h2>{title}</h2>
            {description && <p>{description}</p>}
          </div>
          <button
            className="icon-button"
            aria-label="Close dialog"
            onClick={onClose}
          >
            <X size={21} />
          </button>
        </header>
        {children}
      </section>
    </div>
  );
}
export function Stat({ label, value, note, icon: Icon, tone = "purple" }) {
  return (
    <article className="metric">
      <div className={"metric-icon " + tone}>
        <Icon size={22} />
      </div>
      <div>
        <span>{label}</span>
        <strong>{value}</strong>
        <small>{note}</small>
      </div>
    </article>
  );
}
export function Panel({ title, subtitle, action, children, className = "" }) {
  return (
    <section className={"surface " + className}>
      {title && (
        <header className="surface-head">
          <div>
            <h2>{title}</h2>
            {subtitle && <p>{subtitle}</p>}
          </div>
          {action}
        </header>
      )}
      {children}
    </section>
  );
}
export function Loading() {
  return (
    <div className="loading-state">
      <LoaderCircle className="spin" size={30} />
      <h2>Getting your workspace ready</h2>
      <p>Bringing your campus information together.</p>
    </div>
  );
}
export function ShortLink({ to, children }) {
  return (
    <Link className="inline-link" to={to}>
      {children}
    </Link>
  );
}
export function Tabs({ tabs, value, onChange }) {
  return (
    <div className="tabs" role="tablist">
      {tabs.map(([key, label]) => (
        <button
          key={key}
          role="tab"
          aria-selected={value === key}
          onClick={() => onChange(key)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
