// frontend/src/pages/ComparePage.jsx
import { useState } from 'react';
import { compareSchemes } from '../services/api';

const POPULAR = [
  'PM Kisan Samman Nidhi','Ayushman Bharat Pradhan Mantri Jan Arogya Yojana',
  'Pradhan Mantri Awas Yojana Gramin','Sukanya Samriddhi Yojana',
  'Mahatma Gandhi National Rural Employment Guarantee Act','Skill India Mission PMKVY',
  'Pradhan Mantri Mudra Yojana','National Scholarship Portal',
  'Pradhan Mantri Ujjwala Yojana','Atal Pension Yojana',
];

const ComparePage = () => {
  const [slots,   setSlots]   = useState(['','']);
  const [result,  setResult]  = useState(null);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState('');

  const update = (i, v) => { const n=[...slots]; n[i]=v; setSlots(n); };

  const handleCompare = async () => {
    const schemes = slots.filter(Boolean);
    if (schemes.length < 2) return setError('Select at least 2 schemes.');
    setLoading(true); setError(''); setResult(null);
    try { const d = await compareSchemes(schemes); setResult(d); }
    catch (err) { setError(err.message); }
    finally { setLoading(false); }
  };

  const sel = 'w-full px-4 py-2.5 rounded-xl border border-amber-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-300 cursor-pointer';

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="mb-8 text-center">
        <h1 className="font-display font-bold text-3xl text-gray-900 mb-2">⚖️ Compare Schemes</h1>
        <p className="text-gray-500">Select 2–4 schemes for a side-by-side comparison.</p>
      </div>

      <div className="bg-white/80 rounded-2xl border border-amber-100 p-6 mb-6 shadow-sm">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
          {slots.map((val, i) => (
            <div key={i}>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
                Scheme {i + 1}
              </label>
              <div className="flex gap-2">
                <select value={val} onChange={(e) => update(i, e.target.value)} className={sel}>
                  <option value="">-- Select a scheme --</option>
                  {POPULAR.filter((s) => !slots.includes(s) || s === val).map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
                {slots.length > 2 && (
                  <button onClick={() => setSlots(slots.filter((_,idx)=>idx!==i))}
                    className="text-red-400 hover:text-red-600 px-2 text-lg flex-shrink-0">✕</button>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="flex gap-3">
          {slots.length < 4 && (
            <button onClick={() => setSlots([...slots,''])}
              className="text-sm text-amber-600 border border-amber-300 px-4 py-2 rounded-xl hover:bg-amber-50 transition">
              + Add Scheme
            </button>
          )}
          <button onClick={handleCompare} disabled={loading}
            className="cta-btn ml-auto px-6 py-2 rounded-xl text-white font-semibold text-sm disabled:opacity-50 disabled:cursor-not-allowed">
            {loading ? <span className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/>Comparing…</span> : '⚖️ Compare'}
          </button>
        </div>
      </div>

      {error && <p className="text-red-600 bg-red-50 rounded-xl p-4 mb-4 text-sm">{error}</p>}

      {result?.comparison && (
        <div className="bg-white/90 rounded-2xl border border-amber-100 overflow-hidden shadow-sm">
          <div className="tricolor-bar" />
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-amber-50">
                  <th className="text-left px-5 py-3 font-semibold text-gray-500 w-36 text-xs uppercase tracking-wide">Aspect</th>
                  {result.comparison.schemes.map((s) => (
                    <th key={s} className="text-left px-5 py-3 font-semibold text-gray-800">{s}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {result.comparison.table?.map((row, i) => (
                  <tr key={i} className={i%2===0?'bg-white':'bg-amber-50/30'}>
                    <td className="px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap">{row.aspect}</td>
                    {result.comparison.schemes.map((s) => (
                      <td key={s} className="px-5 py-3 text-gray-700 align-top">{row.values?.[s] || '—'}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {(result.comparison.summary || result.comparison.recommendation) && (
            <div className="p-5 border-t border-amber-100 space-y-2">
              {result.comparison.summary && <p className="text-sm text-gray-700"><strong>Summary:</strong> {result.comparison.summary}</p>}
              {result.comparison.recommendation && <p className="text-sm text-green-700 bg-green-50 rounded-xl px-4 py-2">💡 {result.comparison.recommendation}</p>}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ComparePage;
