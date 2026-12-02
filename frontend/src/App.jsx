import { useEffect, useRef, useState } from "react";
import { Link, Route, Routes } from "react-router-dom";
import { LIMITS, checkText, socket } from "./api";
import Feed from "./pages/Feed";
import Thread from "./pages/Thread";

function loadName() {
  try {
    return localStorage.getItem("nova:name") || "";
  } catch {
    return "";
  }
}

export default function App() {
  const [name, setName] = useState(loadName);
  const [changingName, setChangingName] = useState(false);
  const [draft, setDraft] = useState(name);
  const [nameError, setNameError] = useState("");
  const [connected, setConnected] = useState(socket.connected);
  const dialogRef = useRef(null);
  const dialogOpen = !name || changingName;

  useEffect(() => {
    const on = () => setConnected(true);
    const off = () => setConnected(false);
    socket.on("connect", on);
    socket.on("disconnect", off);
    return () => {
      socket.off("connect", on);
      socket.off("disconnect", off);
    };
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialogOpen && !dialog.open) {
      setDraft(name);
      setNameError("");
      dialog.showModal();
    } else if (!dialogOpen && dialog.open) {
      dialog.close();
    }
  }, [dialogOpen, name]);

  function saveName(e) {
    e.preventDefault();
    const error = checkText(draft, "Name", LIMITS.author, true);
    if (error) return setNameError(error);
    const clean = draft.trim();
    setName(clean);
    try {
      localStorage.setItem("nova:name", clean);
    } catch {
      // private mode can block storage; the name still works until reload
    }
    setChangingName(false);
  }

  return (
    <>
      <a href="#main" className="skip-link">Skip to main content</a>
      <header className="site-header">
        <nav aria-label="Main">
          <Link to="/" className="brand">Nova <span>Threads</span></Link>
          <span className={connected ? "status live" : "status"}>{connected ? "Live" : "Offline"}</span>
          {name && (
            <button type="button" className="btn small light" onClick={() => setChangingName(true)}>
              {name}
              <span className="sr-only"> (change name)</span>
            </button>
          )}
        </nav>
      </header>

      <main id="main" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<Feed name={name} />} />
          <Route path="/t/:id" element={<Thread name={name} />} />
          <Route
            path="*"
            element={
              <>
                <h1>Page not found</h1>
                <Link to="/">Back to the feed</Link>
              </>
            }
          />
        </Routes>
      </main>

      <dialog
        ref={dialogRef}
        aria-labelledby="name-title"
        onCancel={(e) => (name ? setChangingName(false) : e.preventDefault())}
      >
        <form onSubmit={saveName} noValidate>
          <h2 id="name-title">{name ? "Change your name" : "Welcome to Nova Threads"}</h2>
          <p>Pick the name other people will see on your posts.</p>
          <div className="field">
            <label htmlFor="name-input">Display name</label>
            <input
              id="name-input"
              autoFocus
              value={draft}
              onChange={(e) => {
                setDraft(e.target.value);
                setNameError("");
              }}
              aria-invalid={nameError ? true : undefined}
              aria-describedby={nameError ? "name-count name-error" : "name-count"}
            />
            <div className="field-info">
              {nameError && <span id="name-error" className="error">{nameError}</span>}
              <span id="name-count" className={draft.trim().length > LIMITS.author ? "counter over" : "counter"}>
                {draft.trim().length}/{LIMITS.author}
              </span>
            </div>
          </div>
          <div className="actions">
            {name && (
              <button type="button" className="btn secondary" onClick={() => setChangingName(false)}>
                Cancel
              </button>
            )}
            <button type="submit" className="btn">Save</button>
          </div>
        </form>
      </dialog>
    </>
  );
}
