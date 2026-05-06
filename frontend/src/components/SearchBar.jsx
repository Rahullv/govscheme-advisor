// frontend/src/components/SearchBar.jsx
import { useState, useRef } from 'react';
import SearchSuggestions from './SearchSuggestions';
import { getSuggestions } from '../services/api';

const EXAMPLES = [
  'Schemes for farmers in Maharashtra',
  'Health insurance for BPL families',
  'Scholarships for SC/ST students',
  'Housing schemes for rural poor',
  'Employment schemes for rural women',
];

const SearchBar = ({ onSearch, loading }) => {
  const [query,       setQuery]       = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showSugg,    setShowSugg]    = useState(false);
  const timer = useRef(null);

  const handleChange = (e) => {
    const val = e.target.value;
    setQuery(val);
    clearTimeout(timer.current);
    if (val.trim().length < 3) { setSuggestions([]); setShowSugg(false); return; }
    timer.current = setTimeout(async () => {
      try {
        const d = await getSuggestions(val.trim());
        setSuggestions(d.suggestions || []);
        setShowSugg(true);
      } catch { /* silent */ }
    }, 380);
  };

  const submit = (q) => {
    const trimmed = (q || query).trim();
    if (!trimmed || loading) return;
    setShowSugg(false);
    onSearch(trimmed);
  };

  return (
    <div className="w-full">
      <form onSubmit={(e) => { e.preventDefault(); submit(); }} className="flex gap-3 relative">
        <div className="flex-1 relative">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-amber-500 pointer-events-none">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </span>
          <input
            type="text"
            value={query}
            onChange={handleChange}
            onFocus={() => suggestions.length > 0 && setShowSugg(true)}
            onBlur={() => setTimeout(() => setShowSugg(false), 180)}
            disabled={loading}
            placeholder="Ask in plain language… e.g. 'schemes for farmers with small land holding'"
            className="search-input w-full pl-12 pr-4 py-4 rounded-2xl border-2 border-amber-200
                       bg-white/80 text-gray-800 placeholder-gray-400 text-sm
                       disabled:opacity-60 transition"
          />
          <SearchSuggestions
            suggestions={suggestions}
            visible={showSugg}
            onSelect={(s) => { setQuery(s); submit(s); }}
          />
        </div>

        <button
          type="submit"
          disabled={!query.trim() || loading}
          className="cta-btn flex-shrink-0 flex items-center gap-2 px-6 py-4 rounded-2xl
                     text-white font-semibold text-sm
                     disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none"
        >
          {loading ? (
            <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /><span>Searching…</span></>
          ) : (
            <><svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg><span>Find Schemes</span></>
          )}
        </button>
      </form>

      {/* Example pills */}
      <div className="mt-3 flex flex-wrap gap-2">
        <span className="text-xs text-gray-400 self-center">Try:</span>
        {EXAMPLES.map((ex) => (
          <button key={ex} onClick={() => { setQuery(ex); submit(ex); }} disabled={loading}
            className="text-xs px-3 py-1.5 rounded-full border border-amber-200 bg-amber-50
                       text-amber-700 hover:bg-amber-100 transition disabled:opacity-50">
            {ex}
          </button>
        ))}
      </div>
    </div>
  );
};

export default SearchBar;
