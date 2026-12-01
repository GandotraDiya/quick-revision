import { Link } from "../router";

export type PagerLink = { kicker: string; label: string; to: string };

export function Pager({ previous, next }: { previous?: PagerLink; next?: PagerLink }) {
  return (
    <nav className="pager" aria-label="Previous and next">
      {previous ? (
        <Link to={previous.to} className="pager-link">
          <span className="pager-kicker">← {previous.kicker}</span>
          <span className="pager-label">{previous.label}</span>
        </Link>
      ) : (
        <span />
      )}
      {next ? (
        <Link to={next.to} className="pager-link pager-next">
          <span className="pager-kicker">{next.kicker} →</span>
          <span className="pager-label">{next.label}</span>
        </Link>
      ) : null}
    </nav>
  );
}
