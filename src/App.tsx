import { lazy, Suspense, useEffect, useRef, useState, type ReactElement } from "react";
import { LoadingPage, ProfileErrorPage, ProfilePage, ResetPasswordPage, SignInPage, SignUpPage } from "./components/AuthPages";
import { Catalog } from "./components/Catalog";
import { Header } from "./components/Header";
import { QuestionBank } from "./components/QuestionBank";
import { SearchDialog } from "./components/SearchDialog";
import { SubjectOverview } from "./components/SubjectOverview";
import { TopicView } from "./components/TopicView";
import { subjectById, topicById } from "./data/catalog";
import { isAdminRole } from "./lib/db";
import { clearAttempts, loadAttempts, useAttemptsReady } from "./lib/attempts";
import { startAuth, useAuth } from "./lib/auth";
import { usePageTracking } from "./lib/tracking";
import { isPublicRoute, Link, navigate, paths, useLocation, useRoute } from "./router";
import type { SearchHit } from "./types";

// Only admins open the dashboard, so its code loads on demand instead of with every page.
const AdminPage = lazy(() => import("./components/AdminPage"));

export function App() {
  const route = useRoute();
  const location = useLocation();
  const [navOpen, setNavOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const firstRender = useRef(true);
  const auth = useAuth();
  const subject = "subjectId" in route ? subjectById[route.subjectId] : null;

  useEffect(() => startAuth(), []);

  // After sign-in, load the student's saved MCQ answers, so answered questions lock on every device.
  const attemptsReady = useAttemptsReady();
  const userId = auth.status === "ready" ? auth.user?.id : undefined;
  useEffect(() => {
    if (userId) void loadAttempts(userId);
    else clearAttempts();
  }, [userId]);

  // Engagement tracking on topic pages, concept pages and the question bank, once the student is signed in.
  const trackable = auth.status === "ready" && attemptsReady && (route.page === "topic" || route.page === "questions");
  const pageContext = trackable
    ? {
        subjectId: route.subjectId,
        topicId: route.topicId,
        conceptId: route.page === "topic" && route.section.kind === "concept" ? route.section.conceptId : null,
        pagePath: location.split("?")[0],
      }
    : null;
  usePageTracking(pageContext);

  // The whole learning site needs sign-in: send visitors to /signin and bring them back afterwards.
  // Someone who signs out on purpose gets a plain /signin, so the next person to sign in on this
  // browser starts on their own home page, not on the page the last person left.
  const wasSignedIn = useRef(false);
  useEffect(() => {
    if (auth.status === "loading") return;
    const signedOutNow = wasSignedIn.current && auth.status === "signedOut";
    wasSignedIn.current = auth.status === "ready";
    if (auth.recovery && route.page !== "reset") {
      navigate(paths.reset(), { replace: true });
      return;
    }
    if (isPublicRoute(route)) {
      if (auth.status === "ready" && (route.page === "signin" || route.page === "signup")) {
        // Admins start on their dashboard after signing in, unless they were sent here from a specific page.
        // Students never go to an admin address (an old link left in the browser): they go to the courses.
        const admin = isAdminRole(auth.profile?.role);
        const toAdmin = /^\/admin(\/|\?|$)/.test(route.next);
        const target = route.next === "/" && admin ? paths.admin() : toAdmin && !admin ? paths.home() : route.next;
        navigate(target, { replace: true });
      }
      return;
    }
    if (auth.status === "signedOut" || auth.status === "unconfigured") navigate(paths.signin(signedOutNow ? undefined : location), { replace: true });
  }, [auth.status, auth.recovery, route, location]);

  useEffect(() => {
    setNavOpen(false);
    setSearchOpen(false);
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    document.getElementById("main")?.focus({ preventScroll: true });
  }, [location]);

  useEffect(() => {
    let title = "Quick Revision";
    if (route.page === "subject") {
      title = subjectById[route.subjectId].title;
    } else if (route.page === "topic") {
      const topic = topicById[route.topicId];
      const section = route.section;
      const part =
        section.kind === "concept"
          ? topic.concepts.find((concept) => concept.id === section.conceptId)?.title
          : section.kind === "revision"
            ? "Quick revision"
            : section.kind === "practice"
              ? "Practice check"
              : "Overview";
      title = `${part} · ${topic.title}`;
    } else if (route.page === "questions") {
      title = `Question bank · ${topicById[route.topicId].title}`;
    } else if (route.page === "signin") {
      title = "Sign in";
    } else if (route.page === "signup") {
      title = "Create your account";
    } else if (route.page === "reset") {
      title = "Reset password";
    } else if (route.page === "admin") {
      title = "Admin dashboard";
    }
    document.title = route.page === "catalog" ? "Quick Revision" : `${title} · Quick Revision`;
  }, [route]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const element = event.target;
      const typing =
        element instanceof HTMLElement &&
        (element.tagName === "INPUT" || element.tagName === "TEXTAREA" || element.isContentEditable);
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen(true);
      } else if (event.key === "/" && !typing) {
        event.preventDefault();
        setSearchOpen(true);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function openHit(hit: SearchHit) {
    setSearchOpen(false);
    navigate(hit.kind === "Question" ? paths.questions(hit.topicId, hit.targetId) : paths.concept(hit.topicId, hit.targetId));
  }

  const topic = route.page === "topic" || route.page === "questions" ? topicById[route.topicId] : null;

  // Sign-in, sign-up and reset pages, and everything shown before the student is fully signed in.
  let gate: ReactElement | null = null;
  if (auth.status === "needsProfile" && route.page !== "reset") gate = <ProfilePage />;
  // Signed in, but the profile couldn't be loaded: say so, even on the sign-in page.
  else if (auth.status === "error" && route.page !== "reset") gate = <ProfileErrorPage />;
  else if (route.page === "signin") gate = <SignInPage key="signin" next={route.next} />;
  else if (route.page === "signup") gate = <SignUpPage key="signup" next={route.next} />;
  else if (route.page === "reset") gate = <ResetPasswordPage />;
  else if (auth.status === "error") gate = <ProfileErrorPage />;
  else if (auth.status !== "ready" || !attemptsReady) gate = <LoadingPage />;

  if (gate) {
    return (
      // Sign-in and account pages fill the screen with their own brand panel and theme switch.
      <div className="app">{gate}</div>
    );
  }

  return (
    <div className="app">
      {/* The admin dashboard has its own slim top bar. */}
      {route.page === "admin" && isAdminRole(auth.profile?.role) ? null : (
        <Header
          subject={subject}
          topic={topic}
          inQuestionBank={route.page === "questions"}
          menuOpen={navOpen}
          onMenu={route.page === "topic" ? () => setNavOpen((value) => !value) : undefined}
          onSearch={() => setSearchOpen(true)}
          hideSearch={route.page === "catalog"}
        />
      )}
      {route.page === "catalog" ? <Catalog /> : null}
      {route.page === "subject" && subject ? <SubjectOverview subject={subject} /> : null}
      {route.page === "topic" ? (
        <TopicView
          topic={topicById[route.topicId]}
          section={route.section}
          navOpen={navOpen}
          onCloseNav={() => setNavOpen(false)}
        />
      ) : null}
      {route.page === "questions" ? (
        <QuestionBank key={route.topicId} topic={topicById[route.topicId]} focus={route.focus} />
      ) : null}
      {route.page === "admin" ? (
        <Suspense fallback={<LoadingPage text="Loading the dashboard…" />}>
          <AdminPage />
        </Suspense>
      ) : null}
      {route.page === "notfound" ? (
        <main id="main" tabIndex={-1} className="page page-narrow">
          <p className="eyebrow">Page not found</p>
          <h1>This page does not exist</h1>
          <p className="lede">The address does not match a subject, topic, concept, or question bank.</p>
          <p className="actions">
            <Link to={paths.home()} className="button button-primary">
              Go to subjects
            </Link>
          </p>
        </main>
      ) : null}
      {searchOpen ? (
        <SearchDialog subjectId={subject?.id} onClose={() => setSearchOpen(false)} onSelect={openHit} />
      ) : null}
    </div>
  );
}
