import { useEffect, useRef, useState } from "react";
import { Catalog } from "./components/Catalog";
import { Header } from "./components/Header";
import { QuestionBank } from "./components/QuestionBank";
import { SearchDialog } from "./components/SearchDialog";
import { SubjectOverview } from "./components/SubjectOverview";
import { TopicView } from "./components/TopicView";
import { subjectById, topicById } from "./data/catalog";
import { Link, navigate, paths, useLocation, useRoute } from "./router";
import type { SearchHit } from "./types";

export function App() {
  const route = useRoute();
  const location = useLocation();
  const [navOpen, setNavOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const firstRender = useRef(true);
  const subject = route.page === "catalog" || route.page === "notfound" ? null : subjectById[route.subjectId];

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

  return (
    <div className="app">
      <Header
        subject={subject}
        topic={topic}
        inQuestionBank={route.page === "questions"}
        menuOpen={navOpen}
        onMenu={route.page === "topic" ? () => setNavOpen((value) => !value) : undefined}
        onSearch={() => setSearchOpen(true)}
      />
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
