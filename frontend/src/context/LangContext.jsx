// frontend/src/context/LangContext.jsx
import { createContext, useContext, useState } from 'react';

const Ctx = createContext(null);

export const LangProvider = ({ children }) => {
  const [language, setLanguage] = useState('en');
  return <Ctx.Provider value={{ language, setLanguage }}>{children}</Ctx.Provider>;
};

export const useLang = () => { const c = useContext(Ctx); if (!c) throw new Error('useLang outside LangProvider'); return c; };
