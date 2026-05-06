// frontend/src/pages/AdminPage.jsx
import { useState } from 'react';
import { getAdminStats } from '../services/api';

const Stat = ({ title, value, sub, color = '#FF9933' }) => (
  <div className="bg-white/80 rounded-2xl border border-amber-100 p-5 shadow-sm">
    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">{title}</p>
    <p className="font-display font-bold text-3xl" style={{ color }}>{value}</p>
    {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
  </div>
);

const Table = ({ title, rows, nameKey, countKey, countLabel = 'Count' }) => (
  <div className="bg-white/80 rounded-2xl border border-amber-100 shadow-sm overflow-hidden">
    <div className="px-5 py-4 border-b border-amber-100">
      <h3 className="font-semibold text-gray-800">{title}</h3>
    </div>
    {!rows?.length
      ? <p className="text-gray-400 text-sm p-5">No data yet.</p>
      : (
        <table className="w-full text-sm">
          <thead className="bg-amber-50">
            <tr>
              <th className="text-left px-5 py-2.5 text-xs text-gray-500 font-semibold">#</th>
              <th className="text-left px-5 py-2.5 text-xs text-gray-500 font-semibold">Name</th>
              <th className="text-right px-5 py-2.5 text-xs text-gray-500 font-semibold">{countLabel}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i} className={i%2===0?'bg-white':'bg-amber-50/30'}>
                <td className="px-5 py-2.5 text-gray-400">{i+1}</td>
                <td className="px-5 py-2.5 text-gray-700 max-w-xs truncate">{r[nameKey]}</td>
                <td className="px-5 py-2.5 text-right font-semibold text-amber-600">{r[countKey]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )
    }
  </div>
);

const AdminPage = () => {
  const [key,     setKey]     = useState('');
  const [stats,   setStats]   = useState(null);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState('');

  const fetchStats = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try { const d = await getAdminStats(key); setStats(d.stats); }
    catch (err) { setError(err.message); }
    finally { setLoading(false); }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-8 text-center">
        <h1 className="font-display font-bold text-3xl text-gray-900 mb-2">📊 Admin Dashboard</h1>
        <p className="text-gray-500">Analytics and usage statistics.</p>
      </div>

      {!stats && (
        <form onSubmit={fetchStats}
          className="bg-white/80 rounded-2xl border border-amber-100 p-6 max-w-sm mx-auto shadow-sm">
          <label className="block text-sm font-medium text-gray-700 mb-2">Admin Key</label>
          <input type="password" value={key} onChange={(e)=>setKey(e.target.value)}
            placeholder="Enter admin key"
            className="w-full px-4 py-2.5 rounded-xl border border-amber-200 text-sm mb-3 focus:outline-none focus:ring-2 focus:ring-amber-300" />
          {error && <p className="text-red-600 text-sm mb-3">{error}</p>}
          <button type="submit" disabled={loading}
            className="cta-btn w-full py-2.5 rounded-xl text-white font-semibold text-sm">
            {loading ? 'Loading…' : '🔐 View Dashboard'}
          </button>
          <p className="text-xs text-gray-400 mt-3 text-center">Default key: admin-bharat-2024</p>
        </form>
      )}

      {stats && (
        <div className="space-y-6">
          {/* Stat cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <Stat title="Total Queries" value={stats.totalQueries} sub="All time" />
            <Stat title="Last 24 Hours" value={stats.last24h} sub="Recent activity" color="#000080" />
            <Stat title="Hindi Queries" value={stats.langBreakdown?.hi||0} sub="हिन्दी searches" color="#138808" />
            <Stat title="Apply Clicks"  value={stats.topApplyClicks?.reduce((a,c)=>a+c.count,0)||0} sub="Total clicks" />
          </div>

          {/* Top tables */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Table title="🔍 Top Searches"       rows={stats.topSearches}    nameKey="name" countKey="count" countLabel="Searches" />
            <Table title="🏛️ Top Viewed Schemes" rows={stats.topSchemes}     nameKey="name" countKey="count" countLabel="Views"    />
          </div>
          <Table title="🔗 Top Apply Clicks" rows={stats.topApplyClicks} nameKey="name" countKey="count" countLabel="Clicks" />

          {/* Recent queries */}
          <div className="bg-white/80 rounded-2xl border border-amber-100 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-amber-100">
              <h3 className="font-semibold text-gray-800">🕐 Recent Queries</h3>
            </div>
            <div className="divide-y divide-amber-50">
              {(stats.recentQueries||[]).slice(0,15).map((q,i)=>(
                <div key={i} className="px-5 py-3 flex items-center justify-between gap-4">
                  <p className="text-sm text-gray-700 flex-1 truncate">{q.question}</p>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${q.language==='hi'?'bg-orange-100 text-orange-600':'bg-blue-100 text-blue-600'}`}>
                      {q.language==='hi'?'हिन्दी':'EN'}
                    </span>
                    <span className="text-xs text-gray-400">{q.resultCount} results</span>
                    <span className="text-xs text-gray-300">{new Date(q.ts).toLocaleTimeString()}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button onClick={()=>setStats(null)}
            className="text-sm text-gray-400 hover:text-gray-600 underline block mx-auto">
            Re-enter key
          </button>
        </div>
      )}
    </div>
  );
};

export default AdminPage;
