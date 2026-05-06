// frontend/src/components/SchemeResults.jsx
import SchemeCard from './SchemeCard';

const SkeletonCard = () => (
  <div className="rounded-2xl border border-amber-100 bg-amber-50/50 p-5 space-y-3 overflow-hidden">
    <div className="skeleton h-5 w-24 rounded-full" />
    <div className="skeleton h-6 w-3/4" />
    <div className="skeleton h-4 w-full" />
    <div className="skeleton h-4 w-5/6" />
    <div className="skeleton h-4 w-4/6" />
    <div className="flex justify-between mt-4 gap-3">
      <div className="skeleton h-8 w-32 rounded-xl" />
      <div className="skeleton h-8 w-24 rounded-xl" />
    </div>
  </div>
);

const SchemeResults = ({ schemes, loading, error, hasSearched, query }) => {
  if (loading) {
    return (
      <div>
        <div className="flex items-center gap-3 mb-6">
          <div className="chakra-spin" />
          <div>
            <p className="text-sm font-medium text-gray-600">Searching 60+ government schemes…</p>
            <p className="text-xs text-gray-400 mt-0.5">AI is finding the best matches for you</p>
          </div>
        </div>
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mb-4">
          <svg className="w-8 h-8 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <h3 className="font-display font-semibold text-gray-800 text-lg mb-2">Something went wrong</h3>
        <p className="text-sm text-gray-500 max-w-sm">{error}</p>
        <p className="text-xs text-gray-400 mt-2">Make sure the backend is running and API keys are set.</p>
      </div>
    );
  }

  if (!hasSearched) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="relative w-24 h-24 mb-6">
          <div className="absolute inset-0 rounded-full border-4 border-amber-200" />
          <div className="absolute inset-2 rounded-full border-2 border-dashed border-blue-300 animate-spin" style={{ animationDuration: '6s' }} />
          <div className="absolute inset-0 flex items-center justify-center text-3xl">🇮🇳</div>
        </div>
        <h3 className="font-display font-semibold text-gray-700 text-xl mb-2">Find Your Scheme</h3>
        <p className="text-sm text-gray-400 max-w-sm leading-relaxed">
          Search in plain language or use the filters on the left to browse by category.
        </p>
        <div className="flex flex-wrap justify-center gap-3 mt-6">
          {[['60+', 'Schemes Indexed'], ['AI', 'Powered Search'], ['6', 'Categories']].map(([v, d]) => (
            <div key={d} className="bg-white/80 border border-amber-100 rounded-2xl px-4 py-3 text-center">
              <div className="text-lg font-bold grad-text">{v}</div>
              <div className="text-xs text-gray-400">{d}</div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!schemes.length) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="text-5xl mb-4">🔍</div>
        <h3 className="font-display font-semibold text-gray-700 text-lg mb-2">No Schemes Found</h3>
        <p className="text-sm text-gray-500 max-w-sm">
          No matches for <em>"{query}"</em>. Try different keywords or use the category filters.
        </p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="font-display font-semibold text-gray-800 text-lg">
            {schemes.length} Scheme{schemes.length !== 1 ? 's' : ''} Found
          </h2>
          {query && (
            <p className="text-xs text-gray-400 mt-0.5">
              Results for: <span className="text-amber-600 font-medium">"{query}"</span>
            </p>
          )}
        </div>
        <span className="text-xs bg-green-50 text-green-600 border border-green-200 px-3 py-1 rounded-full">
          ✓ AI Retrieved
        </span>
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        {schemes.map((s, i) => (
          <SchemeCard key={`${s.scheme}-${i}`} scheme={s} index={i} />
        ))}
      </div>
    </div>
  );
};

export default SchemeResults;
