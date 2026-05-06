// frontend/src/components/ExplainModal.jsx
import { useState, useEffect } from 'react';
import { explainScheme } from '../services/api';

const ExplainModal = ({ scheme, onClose }) => {
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState('');

  useEffect(() => {
    explainScheme(scheme)
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 overflow-hidden">
        <div className="tricolor-bar" />
        <div className="p-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <span className="text-xs font-semibold text-amber-600 uppercase tracking-wide">
                Simple Explanation
              </span>
              <h2 className="font-display font-bold text-lg text-gray-900 mt-0.5 leading-tight">
                {scheme.scheme}
              </h2>
            </div>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl ml-3 flex-shrink-0">✕</button>
          </div>

          {loading && (
            <div className="flex items-center gap-3 py-10">
              <div className="chakra-spin" />
              <p className="text-gray-500 text-sm">Simplifying explanation…</p>
            </div>
          )}

          {error && (
            <p className="text-red-600 bg-red-50 rounded-xl px-4 py-3 text-sm">{error}</p>
          )}

          {data && !loading && (
            <div className="space-y-3">
              <div className="bg-blue-50 rounded-xl p-4">
                <p className="text-sm text-blue-900 leading-relaxed">{data.simpleExplanation}</p>
              </div>
              {[
                { label: '👥 Who is it for?', val: data.whoIsItFor },
                { label: '🎁 What you get',   val: data.whatYouGet },
                { label: '📝 How to apply',   val: data.howToApply },
              ].map(
                (r) =>
                  r.val && (
                    <div key={r.label} className="bg-amber-50 rounded-xl px-4 py-3">
                      <p className="text-xs font-semibold text-amber-700 mb-0.5">{r.label}</p>
                      <p className="text-sm text-gray-700">{r.val}</p>
                    </div>
                  )
              )}
              {data.apply_link && data.apply_link !== '#' && (
                <a
                  href={data.apply_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="cta-btn flex items-center justify-center gap-2 py-2.5 rounded-xl
                             text-white font-semibold text-sm w-full mt-1"
                >
                  Apply Now ↗
                </a>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ExplainModal;
