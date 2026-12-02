import { Link, Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar";
import NameModal from "./components/NameModal";
import LiveBadge from "./components/LiveBadge";
import { EmptyState } from "./components/States";
import FeedPage from "./pages/FeedPage";
import ThreadPage from "./pages/ThreadPage";

function Sidebar() {
  return (
    <aside className="sticky top-[76px] hidden h-fit w-72 shrink-0 space-y-4 lg:block">
      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-nova-navy">Nova Threads</h2>
          <LiveBadge />
        </div>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          The campus conversation board for Wildcats. Start a thread, reply, and watch replies show up live.
        </p>
      </div>
      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="font-bold text-nova-navy">How it works</h2>
        <ol className="mt-2 list-inside list-decimal space-y-1.5 text-sm text-slate-600">
          <li>Pick a display name</li>
          <li>Post a topic to start a thread</li>
          <li>Open a thread to read and reply</li>
        </ol>
        <p className="mt-3 text-xs text-slate-400">Tip: Ctrl + Enter posts.</p>
      </div>
      <p className="px-2 text-xs text-slate-400">Go 'Nova! 💙🤍</p>
    </aside>
  );
}

function NotFound() {
  return (
    <EmptyState title="Page not found">
      <Link to="/" className="font-semibold text-nova-blue hover:underline">Back to the feed</Link>
    </EmptyState>
  );
}

export default function App() {
  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="mx-auto flex max-w-5xl justify-center gap-6 lg:px-4">
        <main className="min-h-[calc(100vh-60px)] w-full max-w-[640px] border-x border-slate-200 bg-white">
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
