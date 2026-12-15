import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <div className="mx-auto max-w-xl px-6 py-24 text-center">
      <p className="text-sm font-medium text-primary">404</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">Page not found</h1>
      <p className="mt-3 text-muted-foreground">That topic doesn't exist (yet). Try the search, or browse every topic.</p>
      <div className="mt-6 flex justify-center gap-3">
        <Link to="/" className="rounded-lg border px-4 py-2 text-sm hover:bg-muted">Home</Link>
        <Link to="/topics" className="rounded-lg bg-primary px-4 py-2 text-sm text-primary-foreground">Browse topics</Link>
      </div>
    </div>
  );
}
