// frontend/src/pages/RecommendPage.jsx
import { useState } from 'react';
import { getRecommendations } from '../services/api';
import SchemeCard from '../components/SchemeCard';

const OCCUPATIONS = ['Farmer','Agricultural Labourer','Student','Homemaker','Daily Wage Labourer','Self-employed','Artisan / Craftsperson','Government Employee','Private Employee','Unemployed','Senior Citizen','Other'];
const GENDERS     = ['Male','Female','Other'];
const STATES      = ['Andhra Pradesh','Bihar','Delhi','Gujarat','Himachal Pradesh','Karnataka','Kerala','Madhya Pradesh','Maharashtra','Odisha','Punjab','Rajasthan','Tamil Nadu','Telangana','Uttar Pradesh','West Bengal','Other'];
const CATEGORIES  = ['General','SC','ST','OBC','Minority','EWS'];

const sel = 'w-full px-4 py-2.5 rounded-xl border border-amber-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-300 cursor-pointer';
const inp = 'w-full px-4 py-2.5 rounded-xl border border-amber-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-300';
const F   = ({ label, req, children }) => <div><label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">{label}{req&&<span className="text-red-400 ml-0.5">*</span>}</label>{children}</div>;

const RecommendPage = () => {
  const [profile,  setProfile]  = useState({ age:'', income:'', gender:'', occupation:'', state:'', category:'', hasLand:'', isDisabled:'' });
  const [results,  setResults]  = useState(null);
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState('');

  const set = (k) => (e) => setProfile((p) => ({ ...p, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError(''); setResults(null);
    try { const d = await getRecommendations(profile); setResults(d.results || []); }
    catch (err) { setError(err.message); }
    finally { setLoading(false); }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="mb-8 text-center">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-4 text-2xl" style={{background:'linear-gradient(135deg,#FF9933,#e07a1e)'}}>🤖</div>
        <h1 className="font-display font-bold text-3xl text-gray-900 mb-2">Auto Recommendation Engine</h1>
        <p className="text-gray-500 max-w-md mx-auto">Tell us about yourself and our AI will instantly find every scheme you're likely to qualify for.</p>
      </div>

      <div className="bg-white/80 rounded-2xl border border-amber-100 p-6 mb-8 shadow-sm">
        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <F label="Age" req><input type="number" min="1" max="120" value={profile.age} onChange={set('age')} required placeholder="e.g. 42" className={inp}/></F>
          <F label="Annual Income (₹)" req><input type="number" min="0" value={profile.income} onChange={set('income')} required placeholder="e.g. 120000" className={inp}/></F>
          <F label="Gender" req><select value={profile.gender} onChange={set('gender')} required className={sel}><option value="">Select</option>{GENDERS.map(g=><option key={g}>{g}</option>)}</select></F>
          <F label="Occupation" req><select value={profile.occupation} onChange={set('occupation')} required className={sel}><option value="">Select</option>{OCCUPATIONS.map(o=><option key={o}>{o}</option>)}</select></F>
          <F label="State"><select value={profile.state} onChange={set('state')} className={sel}><option value="">Select</option>{STATES.map(s=><option key={s}>{s}</option>)}</select></F>
          <F label="Caste Category"><select value={profile.category} onChange={set('category')} className={sel}><option value="">Select</option>{CATEGORIES.map(c=><option key={c}>{c}</option>)}</select></F>
          <F label="Owns Agricultural Land?"><select value={profile.hasLand} onChange={set('hasLand')} className={sel}><option value="">Select</option><option value="yes">Yes</option><option value="no">No</option></select></F>
          <F label="Has Disability?"><select value={profile.isDisabled} onChange={set('isDisabled')} className={sel}><option value="">Select</option><option value="yes">Yes</option><option value="no">No</option></select></F>
          <div className="flex items-end">
            <button type="submit" disabled={loading}
              className="cta-btn w-full py-2.5 rounded-xl text-white font-semibold text-sm disabled:opacity-50 disabled:cursor-not-allowed">
              {loading ? <span className="flex items-center justify-center gap-2"><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/><span>Finding…</span></span> : '🤖 Get My Recommendations'}
            </button>
          </div>
        </form>
      </div>

      {error && <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 mb-6 text-sm">{error}</div>}

      {results !== null && (
        <div>
          <div className={`rounded-2xl p-4 mb-6 flex items-center gap-4 ${results.length ? 'bg-green-50 border border-green-200' : 'bg-amber-50 border border-amber-200'}`}>
            <span className="text-3xl">{results.length ? '🎉' : '🔍'}</span>
            <div>
              <p className={`font-semibold ${results.length ? 'text-green-800' : 'text-amber-800'}`}>
                {results.length ? `${results.length} scheme${results.length!==1?'s':''} recommended for you!` : 'No matching schemes found.'}
              </p>
              <p className={`text-sm mt-0.5 ${results.length ? 'text-green-600' : 'text-amber-600'}`}>
                {results.length ? 'Based on your profile, you may be eligible for these schemes.' : 'Try adjusting your profile or browse using Search.'}
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
            {results.map((s,i) => <SchemeCard key={i} scheme={s} index={i} />)}
          </div>
        </div>
      )}
    </div>
  );
};

export default RecommendPage;
