// frontend/src/components/FilterSidebar.jsx
const CATS = [
  { v: 'all',        label: 'All Categories', icon: '🏛️' },
  { v: 'farmer',     label: 'Farmers',         icon: '🌾' },
  { v: 'women',      label: 'Women',           icon: '👩' },
  { v: 'student',    label: 'Students',        icon: '🎓' },
  { v: 'health',     label: 'Health',          icon: '🏥' },
  { v: 'employment', label: 'Employment',      icon: '💼' },
  { v: 'housing',    label: 'Housing',         icon: '🏠' },
];
const LEVELS = [
  { v: 'all',     label: 'All Levels' },
  { v: 'central', label: 'Central'    },
  { v: 'state',   label: 'State'      },
];

const FilterSidebar = ({ filters, onFilterChange, loading, resultCount }) => (
  <aside className="w-full lg:w-60 flex-shrink-0">
    <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-amber-100 p-5 sticky top-6">

      <div className="flex items-center justify-between mb-5">
        <h2 className="font-display font-semibold text-gray-800 text-lg">Filters</h2>
        {resultCount !== null && (
          <span className="text-xs bg-amber-100 text-amber-700 px-2.5 py-1 rounded-full font-medium">
            {resultCount} results
          </span>
        )}
      </div>

      {/* Category */}
      <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-2">Category</p>
      <div className="space-y-0.5 mb-5">
        {CATS.map(({ v, label, icon }) => (
          <button key={v} disabled={loading} onClick={() => onFilterChange({ ...filters, category: v })}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm transition text-left
              ${filters.category === v
                ? 'text-white font-medium'
                : 'text-gray-600 hover:bg-amber-50'}`}
            style={filters.category === v ? { backgroundColor: '#000080' } : {}}>
            <span>{icon}</span><span>{label}</span>
            {filters.category === v && <svg className="w-3 h-3 ml-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>}
          </button>
        ))}
      </div>

      <div className="tricolor-bar rounded-full mb-5 opacity-40" />

      {/* Level */}
      <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-2">Level</p>
      <div className="space-y-0.5">
        {LEVELS.map(({ v, label }) => (
          <button key={v} disabled={loading} onClick={() => onFilterChange({ ...filters, level: v })}
            className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl text-sm transition text-left
              ${filters.level === v ? 'bg-green-700 text-white font-medium' : 'text-gray-600 hover:bg-green-50'}`}>
            <span className={`w-2 h-2 rounded-full flex-shrink-0 ${v === 'central' ? 'bg-blue-600' : v === 'state' ? 'bg-green-600' : 'bg-gray-400'}`} />
            {label}
          </button>
        ))}
      </div>

      <p className="text-xs text-gray-400 leading-relaxed mt-5 pt-5 border-t border-amber-100">
        Select filters to browse, or use the search bar to ask in plain language.
      </p>
    </div>
  </aside>
);

export default FilterSidebar;
