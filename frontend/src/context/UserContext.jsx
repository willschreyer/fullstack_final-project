import { createContext, useContext, useState } from "react";

const KEY = "nova:name";
const UserContext = createContext(null);

function readName() {
  try {
    return localStorage.getItem(KEY) || "";
  } catch {
    return "";
  }
}

export function UserProvider({ children }) {
  const [name, setNameState] = useState(readName);
  const [editing, setEditing] = useState(false);

  const setName = (value) => {
    const clean = value.trim().slice(0, 40);
    setNameState(clean);
    try {
      localStorage.setItem(KEY, clean);
    } catch {
      /* storage blocked: keep it in memory only */
    }
  };

  return (
    <UserContext.Provider value={{ name, setName, editing, setEditing }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  return useContext(UserContext);
}
