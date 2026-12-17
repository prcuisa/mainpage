import { ArrowLeft, BookOpen, Github, ImageUp, LayoutDashboard, MousePointerClick, Rocket, Search, ShieldCheck } from "lucide-react";
import { LOGO_PATH } from "@/components/brand/logo-path";
import { site } from "@/config/site";
import { CMS_REPO } from "@/lib/cms";
import { SignInButton } from "./SignInButton";
import { LiveBadge } from "./LiveBadge";

const steps = [
  { icon: Github, title: "Sign in", body: "With the GitHub account that owns the repository." },
  { icon: MousePointerClick, title: "Edit", body: "Text, projects, images, menus and SEO, in plain forms." },
  { icon: Rocket, title: "Save & publish", body: "Every Save goes live on the website in about a minute." },
];

const areas = [
  { icon: LayoutDashboard, label: "Home page & sections" },
  { icon: ImageUp, label: "Projects & screenshots" },
  { icon: Search, label: "SEO & search console" },
];

export function StudioMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 512 512" className={className} aria-hidden>
      <defs>
        <linearGradient id="cms-mark" x1="0.18" y1="0.12" x2="0.86" y2="0.9">
          <stop offset="0.35" stopColor="#00E5FF" />
          <stop offset="0.72" stopColor="#FFFFFF" />
        </linearGradient>
      </defs>
      <path d={LOGO_PATH} fill="url(#cms-mark)" fillRule="evenodd" />
    </svg>
  );
}

/** Branded sign-in screen, shown instead of Keystatic's own when nobody is signed in. */
export function StudioLogin({ error }: { error?: string }) {
  return (
    <div className="cms-login">
      {/* Left: what this is */}
      <section className="cms-login__brand" aria-label={`${site.name} Studio`}>
        <div className="cms-login__grid" aria-hidden />
        <div className="cms-login__glow" aria-hidden />

        <header className="cms-login__top">
          <a href="/" className="cms-login__logo">
            <StudioMark className="h-8 w-8" />
            <span>
              {site.name} <em>Studio</em>
            </span>
          </a>
          <LiveBadge />
        </header>

        <div className="cms-login__pitch">
          <p className="cms-eyebrow">Content management</p>
          <h1>
            Edit the website.
            <br />
            <span>Publish in a minute.</span>
          </h1>
          <ol className="cms-steps">
            {steps.map((s, i) => (
              <li key={s.title} style={{ animationDelay: `${120 + i * 90}ms` }}>
                <span className="cms-steps__icon">
                  <s.icon className="h-4 w-4" aria-hidden />
                </span>
                <span>
                  <strong>
                    {i + 1}. {s.title}
                  </strong>
                  <small>{s.body}</small>
                </span>
              </li>
            ))}
          </ol>
        </div>

        <ul className="cms-login__areas" aria-label="What you can edit">
          {areas.map((a) => (
            <li key={a.label}>
              <a.icon className="h-3.5 w-3.5" aria-hidden />
              {a.label}
            </li>
          ))}
        </ul>
      </section>

      {/* Right: sign in */}
      <main className="cms-login__panel">
        <div className="cms-card">
          <StudioMark className="cms-card__mark" />
          <h2>Sign in to Studio</h2>
          <p className="cms-muted">Use the GitHub account with write access to {CMS_REPO}.</p>

          {error ? (
            <div className="cms-alert" role="alert">
              <strong>Sign-in didn’t finish.</strong> {error} Try again, or check that the GitHub App is installed on the repository.
            </div>
          ) : null}

          <SignInButton />

          <div className="cms-card__note">
            <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden />
            <span>Only people with write access to the repository can save. Every change is a commit you can undo.</span>
          </div>
        </div>

        <nav className="cms-login__links" aria-label="Help">
          <a href="/">
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden /> Back to website
          </a>
          <a href={`https://github.com/${CMS_REPO}/blob/main/docs/CMS.md`} target="_blank" rel="noopener noreferrer">
            <BookOpen className="h-3.5 w-3.5" aria-hidden /> Setup guide
          </a>
        </nav>
      </main>
    </div>
  );
}
