// frontend/src/context/AuthContext.jsx
import { createContext, useContext, useState, useCallback } from 'react';
import { loginUser, registerUser } from '../services/api';

const Ctx = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user,  setUser]  = useState(() => { try { return JSON.parse(localStorage.getItem('gs_user')); } catch { return null; } });
  const [token, setToken] = useState(() => localStorage.getItem('gs_token') || null);

  const persist = (t, u) => {
    setToken(t); setUser(u);
    localStorage.setItem('gs_token', t);
    localStorage.setItem('gs_user', JSON.stringify(u));
  };

  const login    = useCallback(async (email, pw)         => { const d = await loginUser(email, pw);        persist(d.token, d.user); return d; }, []);
  const register = useCallback(async (name, email, pw)   => { const d = await registerUser(name, email, pw); persist(d.token, d.user); return d; }, []);
  const logout   = useCallback(() => { setUser(null); setToken(null); localStorage.removeItem('gs_token'); localStorage.removeItem('gs_user'); }, []);

  return (
    <Ctx.Provider value={{ user, token, login, register, logout, isLoggedIn: !!user }}>
      {children}
    </Ctx.Provider>
  );
};

export const useAuth = () => { const c = useContext(Ctx); if (!c) throw new Error('useAuth outside AuthProvider'); return c; };
