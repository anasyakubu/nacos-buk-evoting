import { Link } from 'react-router-dom';

/** A spoiled ballot: the box is there, the mark is not. */
export function NotFoundPage() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-3xl flex-col items-start justify-center px-4 py-20">
      <p className="display fade-up text-[clamp(6rem,22vw,13rem)] leading-none text-green-600">404</p>
      <h1 className="display-md fade-up mt-4 text-4xl text-charcoal-900" style={{ ['--d' as string]: '100ms' }}>
        This page is a spoiled ballot
      </h1>
      <p className="fade-up mt-4 max-w-lg text-lg text-charcoal-600" style={{ ['--d' as string]: '180ms' }}>
        The link may be old or mistyped. Elections and results are all reachable from the elections
        list.
      </p>
      <div className="fade-up mt-8 flex flex-wrap gap-3" style={{ ['--d' as string]: '260ms' }}>
        <Link to="/elections" className="btn-dark">
          Go to elections
        </Link>
        <Link to="/" className="btn-secondary">
          Home
        </Link>
      </div>
    </div>
  );
}
