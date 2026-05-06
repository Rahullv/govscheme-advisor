// frontend/src/components/SchemeCard.jsx
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { saveScheme, postApplyClick } from '../services/api';
import ExplainModal from './ExplainModal';
import GuideModal   from './GuideModal';

const CAT_STYLES = {
  farmer:     { bg: 'bg-green-50',  badge: 'bg-green-100 text-green-700',  border: 'border-green-200',  icon: '🌾' },
  women:      { bg: 'bg-pink-50',   badge: 'bg-pink-100 text-pink-700',    border: 'border-pink-200',   icon: '👩' },
  student:    { bg: 'bg-blue-50',   badge: 'bg-blue-100 text-blue-700',    border: 'border-blue-200',   icon: '🎓' },
  health:     { bg: 'bg-red-50',    badge: 'bg-red-100 text-red-700',      border: 'border-red-200',    icon: '🏥' },
  employment: { bg: 'bg-purple-50', badge: 'bg-purple-100 text-purple-700',border: 'border-purple-200', icon: '💼' },
  housing:    { bg: 'bg-orange-50', badge: 'bg-orange-100 text-orange-700',border: 'border-orange-200', icon: '🏠' },
  default:    { bg: 'bg-amber-50',  badge: 'bg-amber-100 text-amber-700',  border: 'border-amber-200',  icon: '🏛️' },
};

const LEVEL_CLS = {
  central: 'bg-blue-50 text-blue-700 border border-blue-200',
  state:   'bg-emerald-50 text-emerald-700 border border-emerald-200',
};

const DELAY = ['', 'delay-1', 'delay-2', 'delay-3', 'delay-4', 'delay-5', 'delay-6'];

const SchemeCard = ({ scheme, index = 0 }) => {
  const [expanded,     setExpanded]     = useState(false);
  const [showExplain,  setShowExplain]  = useState(false);
  const [showGuide,    setShowGuide]    = useState(false);
  const [saved,        setSaved]        = useState(false);
  const [saveLabel,    setSaveLabel]    = useState('');

  const { isLoggedIn, token } = useAuth();

  const cat   = (scheme.category || '').toLowerCase();
  const style = CAT_STYLES[cat] || CAT_STYLES.default;
  const lvl   = (scheme.level   || '').toLowerCase();
  const lvlCls = LEVEL_CLS[lvl] || 'bg-gray-100 text-gray-600';

  const handleSave = async (e) => {
    e.stopPropagation();
    if (!isLoggedIn) { setSaveLabel('Login first'); setTimeout(() => setSaveLabel(''), 2000); return; }
    try {
      await saveScheme(scheme, token);
      setSaved(true);
      setSaveLabel('Saved!');
      setTimeout(() => setSaveLabel(''), 2200);
    } catch (err) {
      setSaveLabel(err.message.includes('Already') ? 'Already saved' : 'Error');
      setTimeout(() => setSaveLabel(''), 2200);
    }
  };

  const handleApply = () => {
    postApplyClick(scheme.scheme).catch(() => {});
  };

  return (
    <>
      <article
        className={`scheme-card fade-up ${DELAY[index % 7]} rounded-2xl border ${style.border} ${style.bg} overflow-hidden`}
      >
        <div className="tricolor-bar opacity-60" />
        <div className="p-5">
          {/* Badges + title */}
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full ${style.badge}`}>
              <span>{style.icon}</span>{scheme.category || 'General'}
            </span>
            <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${lvlCls}`}>
              {scheme.level || 'N/A'}
            </span>
          </div>
          <h3 className="font-display font-semibold text-gray-900 text-lg leading-tight mb-2">
            {scheme.scheme}
          </h3>
          <p className="text-sm text-gray-600 leading-relaxed mb-4">{scheme.description}</p>

          {/* Match reason (from recommend) */}
          {scheme.matchReason && (
            <p className="text-xs text-green-700 bg-green-50 border border-green-200 rounded-lg px-3 py-1.5 mb-3">
              ✅ {scheme.matchReason}
            </p>
          )}

          {/* Expandable eligibility + benefits */}
          <div
            className={`overflow-hidden transition-all duration-300 ${expanded ? 'max-h-[500px]' : 'max-h-0'}`}
          >
            <div className="space-y-3 mb-4">
              {[
                { icon: '✅', label: 'Eligibility', val: scheme.eligibility, bg: 'bg-white/70' },
                { icon: '🎁', label: 'Benefits',    val: scheme.benefits,    bg: 'bg-white/70' },
              ].map(({ icon, label, val, bg }) => (
                <div key={label} className={`${bg} rounded-xl p-3.5`}>
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
                    {icon} {label}
                  </p>
                  <p className="text-sm text-gray-700 leading-relaxed">{val}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Footer row 1: expand + apply */}
          <div className="flex items-center justify-between">
            <button
              onClick={() => setExpanded((v) => !v)}
              className="flex items-center gap-1.5 text-xs font-medium text-gray-500 hover:text-gray-700 transition"
            >
              <svg
                className={`w-4 h-4 transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`}
                fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
              </svg>
              {expanded ? 'Show less' : 'View eligibility & benefits'}
            </button>

            {scheme.apply_link && scheme.apply_link !== '#' && (
              <a
                href={scheme.apply_link}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleApply}
                className="cta-btn flex items-center gap-1.5 text-sm font-semibold text-white
                           px-4 py-2 rounded-xl shadow-sm"
              >
                Apply Now
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
              </a>
            )}
          </div>

          {/* Footer row 2: save / explain / guide */}
          <div className="flex items-center gap-2 pt-3 mt-2 border-t border-black/5">
            <button
              onClick={handleSave}
              className={`flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg border transition
                ${saved ? 'bg-amber-100 border-amber-300 text-amber-700' : 'border-gray-200 text-gray-500 hover:border-amber-300 hover:text-amber-600'}`}
            >
              {saved ? '⭐ Saved' : '☆ Save'}
              {saveLabel && <span className="ml-1 font-medium">{saveLabel}</span>}
            </button>

            <button
              onClick={() => setShowExplain(true)}
              className="text-xs px-3 py-1.5 rounded-lg border border-gray-200 text-gray-500
                         hover:border-blue-300 hover:text-blue-600 transition"
            >
              💬 Explain Simply
            </button>

            <button
              onClick={() => setShowGuide(true)}
              className="text-xs px-3 py-1.5 rounded-lg border border-gray-200 text-gray-500
                         hover:border-green-300 hover:text-green-600 transition"
            >
              📋 How to Apply
            </button>
          </div>
        </div>
      </article>

      {showExplain && <ExplainModal scheme={scheme} onClose={() => setShowExplain(false)} />}
      {showGuide   && <GuideModal   scheme={scheme} onClose={() => setShowGuide(false)}   />}
    </>
  );
};

export default SchemeCard;
