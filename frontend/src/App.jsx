import { useEffect } from "react";
import { Link, Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar";
import NameModal from "./components/NameModal";
import LiveBadge from "./components/LiveBadge";
import { EmptyState } from "./components/States";
import FeedPage from "./pages/FeedPage";
import ThreadPage from "./pages/ThreadPage";

function Sidebar() {
  return (
    <aside aria-label="About" className="sticky top-19 hidden h-fit w-72 shrink-0 space-y-4 lg:block">
      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-nova-navy">Nova Threads</h2>
          <LiveBadge />
        </div>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          The campus conversation board for Wildcats. Start a thread, reply, and watch replies show up live.
        </p>
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="font-bold text-nova-navy">How it works</h2>
        <ol className="mt-2 list-inside list-decimal space-y-1.5 text-sm text-slate-600">
          <li>Pick a display name</li>
          <li>Post a topic to start a thread</li>
          <li>Open a thread to read and reply</li>
          <li>Edit or delete anything you posted</li>
        </ol>
        <p className="mt-3 text-xs text-slate-600">
          Tip: <kbd>Ctrl</kbd> + <kbd>Enter</kbd> posts.
        </p>
      </section>
      <p className="px-2 text-xs text-slate-600">Go 'Nova!</p>
    </aside>
  );
}

function NotFound() {
  useEffect(() => {
    document.title = "Page not found · Nova Threads";
  }, []);
  return (
    <>
      <h1 className="sr-only">Page not found</h1>
      <EmptyState title="Page not found">
        <Link to="/" className="font-semibold text-nova-navy underline">
          Back to the feed
        </Link>
      </EmptyState>
    </>
  );
}

export default function App() {
  return (
    <div className="min-h-screen">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:font-semibold focus:text-nova-navy focus:shadow-lg"
      >
        Skip to main content
      </a>
      <Navbar />
      <div className="mx-auto flex max-w-5xl justify-center gap-6 lg:px-4">
        <main
          id="main"
          tabIndex={-1}
          className="min-h-[calc(100vh-60px)] w-full max-w-160 border-x border-slate-200 bg-white"
        >
          <Routes>
            <Route path="/" element={<FeedPage />} />
            <Route path="/t/:id" element={<ThreadPage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
        <div className="hidden pt-4 lg:block">
          <Sidebar />
        </div>
      </div>
      <NameModal />
    </div>
  );
}
