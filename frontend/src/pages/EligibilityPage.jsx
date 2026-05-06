// frontend/src/pages/EligibilityPage.jsx
import { useState } from 'react';
import { checkEligibility } from '../services/api';
import SchemeCard from '../components/SchemeCard';

const OCCUPATIONS = ['Farmer','Agricultural Labourer','Student','Homemaker','Daily Wage Labourer','Self-employed','Artisan / Craftsperson','Government Employee','Private Employee','Unemployed','Senior Citizen','Other'];
const GENDERS     = ['Male','Female','Other'];
const STATES      = ['Andhra Pradesh','Bihar','Delhi','Gujarat','Himachal Pradesh','Jharkhand','Karnataka','Kerala','Madhya Pradesh','Maharashtra','Odisha','Punjab','Rajasthan','Tamil Nadu','Telangana','Uttar Pradesh','West Bengal','Other'];
const CATEGORIES  = ['General','SC','ST','OBC','Minority','EWS'];

const sel = 'w-full px-4 py-2.5 rounded-xl border border-amber-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-300 cursor-pointer';
const inp = 'w-full px-4 py-2.5 rounded-xl border border-amber-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-300';

const F = ({ label, req, children }) => (
  <div>
    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
      {label}{req && <span className="text-red-400 ml-0.5">*</span>}
    </label>
    {children}
  </div>
);

const EligibilityPage = () => {
  const [profile,  setProfile]  = useState({ age:'', income:'', gender:'', occupation:'', state:'', category:'', hasLand:'', isDisabled:'' });
  const [result,   setResult]   = useState(null);
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState('');
  const [tab,      setTab]      = useState('eligible');

  const set = (k) => (e) => setProfile((p) => ({ ...p, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError(''); setResult(null);
    try { const d = await checkEligibility(profile); setResult(d); }
    catch (err) { setError(err.message); }
    finally { setLoading(false); }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="mb-8 text-center">
        <h1 className="font-display font-bold text-3xl text-gray-900 mb-2">🎯 Eligibility Checker</h1>
        <p className="text-gray-500">Enter your profile to find schemes you qualify for.</p>
      </div>

      <div className="bg-white/80 rounded-2xl border border-amber-100 p-6 mb-8 shadow-sm">
        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <F label="Age" req><input type="number" min="1" max="120" value={profile.age} onChange={set('age')} required placeholder="e.g. 35" className={inp} /></F>
          <F label="Annual Family Income (₹)" req><input type="number" min="0" value={profile.income} onChange={set('income')} required placeholder="e.g. 120000" className={inp} /></F>
          <F label="Gender" req><select value={profile.gender} onChange={set('gender')} required className={sel}><option value="">Select</option>{GENDERS.map(g=><option key={g}>{g}</option>)}</select></F>
          <F label="Occupation" req><select value={profile.occupation} onChange={set('occupation')} required className={sel}><option value="">Select</option>{OCCUPATIONS.map(o=><option key={o}>{o}</option>)}</select></F>
          <F label="State"><select value={profile.state} onChange={set('state')} className={sel}><option value="">Select</option>{STATES.map(s=><option key={s}>{s}</option>)}</select></F>
          <F label="Caste Category"><select value={profile.category} onChange={set('category')} className={sel}><option value="">Select</option>{CATEGORIES.map(c=><option key={c}>{c}</option>)}</select></F>
          <F label="Owns Agricultural Land?"><select value={profile.hasLand} onChange={set('hasLand')} className={sel}><option value="">Select</option><option value="yes">Yes</option><option value="no">No</option></select></F>
          <F label="Has Disability?"><select value={profile.isDisabled} onChange={set('isDisabled')} className={sel}><option value="">Select</option><option value="yes">Yes</option><option value="no">No</option></select></F>
          <div className="flex items-end">
            <button type="submit" disabled={loading}
              className="cta-btn w-full py-2.5 rounded-xl text-white font-semibold text-sm disabled:opacity-50 disabled:cursor-not-allowed">
              {loading ? <span className="flex items-center justify-center gap-2"><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/><span>Checking…</span></span> : '🔍 Check Eligibility'}
            </button>
          </div>
        </form>
      </div>

      {error && <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 mb-6 text-sm">{error}</div>}

      {result && (
        <div>
          <div className="flex gap-3 mb-6">
            {[['eligible','✅ Eligible','green'],['notEligible','❌ Not Eligible','red']].map(([k,label,col])=>(
              <button key={k} onClick={()=>setTab(k)}
                className={`px-5 py-2 rounded-xl text-sm font-semibold transition ${tab===k ? `bg-${col}-600 text-white shadow` : 'bg-white text-gray-600 border border-gray-200'}`}
                style={tab===k ? { backgroundColor: col==='green'?'#16a34a':'#dc2626' } : {}}>
                {label} ({result[k]?.length ?? 0})
              </button>
            ))}
          </div>

          {tab === 'eligible' && (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
              {(result.eligible||[]).length === 0
                ? <p className="text-gray-500 text-sm">No eligible schemes found for your profile.</p>
                : (result.eligible||[]).map((s,i)=><SchemeCard key={i} scheme={s} index={i} />)}
            </div>
          )}

          {tab === 'notEligible' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(result.notEligible||[]).map((s,i)=>(
                <div key={i} className="bg-white/70 rounded-xl border border-red-100 p-4 opacity-80">
                  <h4 className="font-semibold text-gray-700 text-sm mb-1">{s.scheme}</h4>
                  <p className="text-xs text-red-600">{s.reason}</p>
                  {s.apply_link && s.apply_link!=='#' && <a href={s.apply_link} target="_blank" rel="noopener noreferrer" className="text-xs text-amber-600 hover:underline mt-1 block">View scheme →</a>}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default EligibilityPage;
