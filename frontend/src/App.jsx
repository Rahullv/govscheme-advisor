// frontend/src/App.jsx
import { useState, useCallback } from 'react';
import SearchBar       from './components/SearchBar';
import FilterSidebar   from './components/FilterSidebar';
import SchemeResults   from './components/SchemeResults';
import LanguageSelector from './components/LanguageSelector';
import AuthModal       from './components/AuthModal';
import EligibilityPage from './pages/EligibilityPage';
import RecommendPage   from './pages/RecommendPage';
import ComparePage     from './pages/ComparePage';
import SavedPage       from './pages/SavedPage';
import AdminPage       from './pages/AdminPage';
import { askQuestion, filterSchemes } from './services/api';
import { useAuth } from './context/AuthContext';
import { useLang } from './context/LangContext';

const TABS = [
  { id: 'search',      label: '🔍 Search'      },
  { id: 'eligibility', label: '🎯 Eligibility'  },
  { id: 'recommend',   label: '🤖 Recommend'    },
  { id: 'compare',     label: '⚖️ Compare'      },
  { id: 'saved',       label: '⭐ Saved'        },
  { id: 'admin',       label: '📊 Admin'        },
];

export default function App() {
  const [tab,        setTab]        = useState('search');
  const [schemes,    setSchemes]    = useState([]);
  const [loading,    setLoading]    = useState(false);
  const [error,      setError]      = useState(null);
  const [hasSearched,setHasSearched]= useState(false);
  const [query,      setQuery]      = useState('');
  const [filters,    setFilters]    = useState({ category: 'all', level: 'all' });
  const [showAuth,   setShowAuth]   = useState(false);

  const { isLoggedIn, user, logout } = useAuth();
  const { language } = useLang();

  // ── Search ────────────────────────────────────────────────────────────────
  const handleSearch = useCallback(async (q) => {
    setLoading(true); setError(null); setQuery(q); setHasSearched(true);
    try {
      const d = await askQuestion(q, language);
      setSchemes(d.results || []);
    } catch (err) {
      setError(err.message);
      setSchemes([]);
    } finally {
      setLoading(false);
    }
  }, [language]);

  // ── Filter sidebar ────────────────────────────────────────────────────────
  const handleFilter = useCallback(async (newFilters) => {
    setFilters(newFilters); setLoading(true); setError(null); setQuery(''); setHasSearched(true);
    try {
      const d = await filterSchemes(newFilters.category, newFilters.level);
      setSchemes(d.results || []);
    } catch (err) {
      setError(err.message);
      setSchemes([]);
    } finally {
      setLoading(false);
    }
  }, []);

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--cream)' }}>

      {/* ── Header ── */}
      <header className="bg-white/90 backdrop-blur-md border-b border-amber-100 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-3">

          {/* Brand */}
          <div className="flex items-center gap-2.5 flex-shrink-0">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center text-lg"
                 style={{ background: 'linear-gradient(135deg,#FF9933,#e07a1e)' }}>🏛️</div>
            <div className="hidden sm:block">
              <p className="font-display font-bold text-gray-900 text-base leading-none">भारत सेवा</p>
              <p className="text-xs text-gray-400 leading-none mt-0.5">India Scheme Advisor</p>
            </div>
          </div>

          {/* Desktop nav */}
          <nav className="hidden lg:flex items-center gap-1 ml-4">
            {TABS.map((t) => (
              <button key={t.id} onClick={() => setTab(t.id)}
                className={`text-sm px-3 py-1.5 rounded-xl transition ${
                  tab === t.id
                    ? 'bg-amber-500 text-white font-semibold'
                    : 'text-gray-500 hover:bg-amber-50 hover:text-amber-700'
                }`}>
                {t.label}
              </button>
            ))}
          </nav>

          {/* Spacer */}
          <div className="flex-1" />

          {/* Right controls */}
          <div className="flex items-center gap-2">
            <LanguageSelector />
            {isLoggedIn ? (
              <>
                <span className="text-xs text-gray-600 hidden sm:block">Hi, {user?.name}</span>
                <button onClick={logout}
                  className="text-xs text-gray-500 border border-gray-200 px-3 py-1.5 rounded-xl hover:border-gray-300 transition">
                  Sign Out
                </button>
              </>
            ) : (
              <button onClick={() => setShowAuth(true)}
                className="cta-btn text-sm font-semibold text-white px-4 py-1.5 rounded-xl">
                Sign In
              </button>
            )}
          </div>
        </div>

        {/* Mobile nav */}
        <div className="lg:hidden flex overflow-x-auto gap-1 px-4 pb-2">
          {TABS.map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`text-xs px-3 py-1.5 rounded-xl whitespace-nowrap flex-shrink-0 transition ${
                tab === t.id ? 'bg-amber-500 text-white font-semibold' : 'text-gray-500 bg-gray-100'
              }`}>
              {t.label}
            </button>
          ))}
        </div>

        <div className="tricolor-bar opacity-70" />
      </header>

      {/* ── Pages ── */}
      {tab === 'eligibility' && <EligibilityPage />}
      {tab === 'recommend'   && <RecommendPage />}
      {tab === 'compare'     && <ComparePage />}
      {tab === 'saved'       && <SavedPage onLoginRequired={() => setShowAuth(true)} />}
      {tab === 'admin'       && <AdminPage />}

      {tab === 'search' && (
        <>
          {/* Hero */}
          <section className="max-w-7xl mx-auto px-4 pt-10 pb-8">
            <div className="text-center mb-8">
              <h2 className="font-display font-bold text-4xl text-gray-900 mb-3 leading-tight">
                Find the Right{' '}
                <span className="grad-text">Government Scheme</span>
                {' '}for You
              </h2>
              <p className="text-gray-500 text-base max-w-lg mx-auto">
                {language === 'hi'
                  ? 'हिन्दी में सरकारी योजनाओं की जानकारी पाएं — AI द्वारा संचालित।'
                  : 'AI-powered search across 60+ Central and State government schemes. Ask in plain language.'}
              </p>
            </div>
            <div className="max-w-3xl mx-auto">
              <SearchBar onSearch={handleSearch} loading={loading} />
            </div>
          </section>

          {/* Main */}
          <main className="max-w-7xl mx-auto px-4 pb-16">
            <div className="flex flex-col lg:flex-row gap-6">
              <FilterSidebar
                filters={filters}
                onFilterChange={handleFilter}
                loading={loading}
                resultCount={hasSearched ? schemes.length : null}
              />
              <div className="flex-1 min-w-0">
                <SchemeResults
                  schemes={schemes}
                  loading={loading}
                  error={error}
                  hasSearched={hasSearched}
                  query={query}
                />
              </div>
            </div>
          </main>
        </>
      )}

      {/* Footer */}
      <footer className="border-t border-amber-100 bg-white/50 py-6">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-gray-400">
            © 2024 भारत सेवा · For informational purposes only · Verify details at official portals
          </p>
          <div className="flex gap-4 text-xs text-gray-400">
            <a href="https://india.gov.in"       target="_blank" rel="noopener noreferrer" className="hover:text-amber-600 transition">india.gov.in</a>
            <span>·</span>
            <a href="https://scholarships.gov.in" target="_blank" rel="noopener noreferrer" className="hover:text-amber-600 transition">scholarships.gov.in</a>
          </div>
        </div>
      </footer>

      {/* Auth modal */}
      {showAuth && <AuthModal onClose={() => setShowAuth(false)} />}
    </div>
  );
}
