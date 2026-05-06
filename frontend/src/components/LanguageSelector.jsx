// frontend/src/components/LanguageSelector.jsx
import { useLang } from '../context/LangContext';

const LanguageSelector = () => {
  const { language, setLanguage } = useLang();
  return (
    <div className="relative inline-flex items-center">
      <span className="absolute left-2 text-sm pointer-events-none">🌍</span>
      <select
        value={language}
        onChange={(e) => setLanguage(e.target.value)}
        className="appearance-none bg-white/80 border border-amber-200 text-gray-700 text-sm
                   rounded-xl pl-8 pr-6 py-1.5 cursor-pointer
                   focus:outline-none focus:ring-2 focus:ring-amber-300 transition"
      >
        <option value="en">English</option>
        <option value="hi">हिन्दी</option>
      </select>
      <svg className="absolute right-1.5 pointer-events-none w-3 h-3 text-gray-400"
           fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
      </svg>
    </div>
  );
};

export default LanguageSelector;
