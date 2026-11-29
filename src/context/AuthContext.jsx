import { createContext, useContext, useState } from 'react';
import { useData } from './DataContext';

const AuthContext = createContext(null);
const KEY = 'gvr_portal_session';

function readSession() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const { db } = useData();
  const [session, setSession] = useState(readSession);

  const persist = (s) => {
    setSession(s);
    try {
      if (s) localStorage.setItem(KEY, JSON.stringify(s));
      else localStorage.removeItem(KEY);
    } catch {
      /* storage unavailable */
    }
  };

  const loginMember = (identifier, password) => {
    const id = identifier.trim().toUpperCase();
    const digits = id.replace(/\D/g, '');
    let member =
      digits.length === 13 ? db.members.find((m) => m.cnic.replace(/\D/g, '') === digits) : null;
    if (!member) {
      const file = db.files.find((f) => f.fileNo.toUpperCase() === id);
      if (file) member = db.members.find((m) => m.id === file.memberId);
    }
    if (!member) return { ok: false, error: 'No member found with this CNIC or file number.' };
    if (member.password !== password) return { ok: false, error: 'Password is incorrect.' };
    persist({ role: 'member', memberId: member.id });
    return { ok: true };
  };

  const loginAdmin = (username, password) => {
    if (username.trim() === db.admin.username && password === db.admin.password) {
      persist({ role: 'admin' });
      return { ok: true };
    }
    return { ok: false, error: 'Username or password is incorrect.' };
  };

  const logout = () => persist(null);

  const member =
    session?.role === 'member' ? db.members.find((m) => m.id === session.memberId) : null;

  return (
    <AuthContext.Provider value={{ session, member, loginMember, loginAdmin, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
