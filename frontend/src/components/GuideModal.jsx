// frontend/src/components/GuideModal.jsx
import { useState, useEffect } from 'react';
import { getGuide } from '../services/api';

const GuideModal = ({ scheme, onClose }) => {
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState('');

  useEffect(() => {
    getGuide(scheme)
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto">
        <div className="tricolor-bar sticky top-0 z-10" />
        <div className="p-6">
          <div className="flex items-start justify-between mb-5">
            <div>
              <span className="text-xs font-semibold text-green-600 uppercase tracking-wide">
                Application Guide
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
              <p className="text-gray-500 text-sm">Generating guide…</p>
            </div>
          )}

          {error && (
            <p className="text-red-600 bg-red-50 rounded-xl px-4 py-3 text-sm">{error}</p>
          )}

          {data && !loading && (
            <div className="space-y-5">
              {/* Estimated time */}
              {data.estimatedTime && (
                <div className="flex items-center gap-2 bg-amber-50 rounded-xl px-4 py-2.5 text-sm text-gray-700">
                  <span>⏱️</span>
                  <span>Estimated time: <strong>{data.estimatedTime}</strong></span>
                </div>
              )}

              {/* Documents */}
              {data.documentsRequired?.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                    📎 Documents Required
                  </h3>
                  <ul className="space-y-1">
                    {data.documentsRequired.map((doc, i) => (
                      <li key={i} className="flex gap-2 text-sm text-gray-700">
                        <span className="text-amber-500 mt-0.5 flex-shrink-0">•</span>
                        {doc}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Steps */}
              {data.steps?.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
                    📋 Steps to Apply
                  </h3>
                  <div className="space-y-3">
                    {data.steps.map((s) => (
                      <div key={s.step} className="flex gap-3">
                        <div className="w-7 h-7 rounded-full bg-amber-500 text-white text-xs font-bold
                                        flex items-center justify-center flex-shrink-0 mt-0.5">
                          {s.step}
                        </div>
                        <div>
                          <p className="font-semibold text-gray-800 text-sm">{s.title}</p>
                          <p className="text-gray-600 text-sm mt-0.5">{s.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Tips */}
              {data.tips?.length > 0 && (
                <div className="bg-green-50 rounded-xl p-4">
                  <h3 className="text-xs font-semibold text-green-700 uppercase tracking-wide mb-2">
                    💡 Tips
                  </h3>
                  <ul className="space-y-1">
                    {data.tips.map((tip, i) => (
                      <li key={i} className="text-sm text-green-800">• {tip}</li>
                    ))}
                  </ul>
                </div>
              )}

              {data.apply_link && data.apply_link !== '#' && (
                <a
                  href={data.apply_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="cta-btn flex items-center justify-center gap-2 py-2.5 rounded-xl
                             text-white font-semibold text-sm w-full"
                >
                  Start Application ↗
                </a>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default GuideModal;
