// frontend/src/components/SearchSuggestions.jsx
const SearchSuggestions = ({ suggestions, onSelect, visible }) => {
  if (!visible || !suggestions.length) return null;
  return (
    <div className="absolute top-full left-0 right-0 mt-1.5 bg-white rounded-2xl border border-amber-200 shadow-xl z-50 overflow-hidden">
      {suggestions.map((s, i) => (
        <button key={i} onMouseDown={() => onSelect(s)}
          className="w-full text-left px-5 py-3 text-sm text-gray-700 hover:bg-amber-50
                     border-b border-amber-50 last:border-0 flex items-center gap-3 transition">
          <svg className="w-4 h-4 text-amber-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          {s}
        </button>
      ))}
    </div>
  );
};

export default SearchSuggestions;
