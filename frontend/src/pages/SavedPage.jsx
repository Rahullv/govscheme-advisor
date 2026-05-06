// frontend/src/pages/SavedPage.jsx
import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getSaved, unsaveScheme } from '../services/api';
import SchemeCard from '../components/SchemeCard';

const SavedPage = ({ onLoginRequired }) => {
  const { isLoggedIn, token } = useAuth();
  const [saved,   setSaved]   = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isLoggedIn) return;
    setLoading(true);
    getSaved(token)
      .then((d) => setSaved(d.savedSchemes || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [isLoggedIn, token]);

  if (!isLoggedIn) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <div className="text-5xl mb-4">🔐</div>
        <h2 className="font-display font-bold text-2xl text-gray-800 mb-3">Sign in to view saved schemes</h2>
        <p className="text-gray-500 mb-6">Create a free account to save and revisit your favourite schemes.</p>
        <button onClick={onLoginRequired}
          className="cta-btn px-8 py-3 rounded-xl text-white font-semibold">
          Sign In / Register
        </button>
      </div>
    );
  }

  const handleRemove = async (schemeName) => {
    await unsaveScheme(schemeName, token);
    setSaved((prev) => prev.filter((s) => s.scheme !== schemeName));
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="mb-8 text-center">
        <h1 className="font-display font-bold text-3xl text-gray-900 mb-2">⭐ Saved Schemes</h1>
        <p className="text-gray-500">{saved.length} scheme{saved.length !== 1 ? 's' : ''} saved</p>
      </div>

      {loading && <p className="text-center text-gray-400 py-10">Loading…</p>}

      {!loading && saved.length === 0 && (
        <div className="text-center py-16">
          <div className="text-5xl mb-4">📌</div>
          <p className="text-gray-500">No saved schemes yet. Click <strong>☆ Save</strong> on any scheme card.</p>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        {saved.map((s, i) => (
          <div key={s.scheme} className="relative">
            <SchemeCard scheme={s} index={i} />
            <button
              onClick={() => handleRemove(s.scheme)}
              className="absolute top-4 right-4 bg-red-100 text-red-500 hover:bg-red-200
                         text-xs px-2.5 py-1 rounded-lg transition z-10"
            >
              Remove
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SavedPage;
