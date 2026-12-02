import { Link } from "react-router-dom";
import { useUser } from "../context/UserContext";
import Avatar from "./Avatar";
import LiveBadge from "./LiveBadge";

export default function Navbar() {
  const { name, setEditing } = useUser();
  return (
    <header className="sticky top-0 z-30 border-b-4 border-nova-blue bg-nova-navy text-white shadow-md">
      <nav aria-label="Main" className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-3 px-4">
        <Link to="/" className="flex items-center gap-2.5 rounded-full">
          <span
            aria-hidden="true"
            className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-nova-blue bg-white text-lg font-extrabold text-nova-navy"
          >
            V
          </span>
          <span className="text-lg font-bold tracking-tight">
            Nova <span className="text-nova-blue">Threads</span>
          </span>
        </Link>
        <div className="flex items-center gap-3">
          <LiveBadge className="lg:hidden" />
          {name ? (
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="flex items-center gap-2 rounded-full py-1 pl-1 pr-3 transition hover:bg-white/10"
              aria-label={`Signed in as ${name}. Change display name`}
            >
              <Avatar name={name} size="sm" />
              <span className="hidden max-w-40 truncate text-sm font-medium sm:inline">{name}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="rounded-full bg-nova-blue px-4 py-1.5 text-sm font-semibold text-nova-navy hover:bg-white"
            >
              Set name
            </button>
          )}
        </div>
      </nav>
    </header>
  );
}
