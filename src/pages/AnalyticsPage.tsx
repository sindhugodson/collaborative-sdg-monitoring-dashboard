import React, { useState, useEffect } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  LineChart, Line, AreaChart, Area, Legend 
} from 'recharts';
import { Filter, Download, Calendar, Map, Target } from 'lucide-react';
import { SDGData, SDGGoal } from '../types';
import { SDG_GOALS } from '../constants';

export default function AnalyticsPage() {
  const [data, setData] = useState<SDGData[]>([]);
  const [countries, setCountries] = useState<string[]>([]);
  const [selectedCountry, setSelectedCountry] = useState<string>('All');
  const [selectedGoal, setSelectedGoal] = useState<string>('All');
  const [yearRange, setYearRange] = useState<[number, number]>([2018, 2023]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch('/api/sdg-data');
        const json = await res.json();
        setData(json);
        const uniqueCountries = Array.from(new Set(json.map((d: any) => d.country))) as string[];
        setCountries(uniqueCountries);
      } catch (error) {
        console.error("Error fetching analytics data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const filteredData = data.filter(d => {
    const countryMatch = selectedCountry === 'All' || d.country === selectedCountry;
    const goalMatch = selectedGoal === 'All' || d.goal_id === parseInt(selectedGoal);
    const yearMatch = d.year >= yearRange[0] && d.year <= yearRange[1];
    return countryMatch && goalMatch && yearMatch;
  });

  // Chart 1: Country Comparison (if All) or Goal Comparison (if specific country)
  const comparisonData = selectedCountry === 'All' 
    ? countries.map(c => {
        const countryData = filteredData.filter(d => d.country === c);
        const avg = countryData.length > 0 ? countryData.reduce((acc, curr) => acc + curr.value, 0) / countryData.length : 0;
        return { name: c, value: parseFloat(avg.toFixed(1)) };
      }).sort((a, b) => b.value - a.value)
    : SDG_GOALS.map(g => {
        const goalData = filteredData.filter(d => d.goal_id === g.id);
        const avg = goalData.length > 0 ? goalData.reduce((acc, curr) => acc + curr.value, 0) / goalData.length : 0;
        return { name: `Goal ${g.id}`, value: parseFloat(avg.toFixed(1)), fullName: g.name };
      });

  // Chart 2: Yearly Trends
  const trendData = Array.from(new Set(filteredData.map(d => d.year))).sort().map(year => {
    const yearData = filteredData.filter(d => d.year === year);
    const avg = yearData.reduce((acc, curr) => acc + curr.value, 0) / yearData.length;
    return { year, value: parseFloat(avg.toFixed(1)) };
  });

  if (loading) return <div>Loading Analytics...</div>;

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Advanced Data Analytics</h1>
          <p className="text-slate-500">Deep dive into sustainability metrics with custom filters.</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-xl font-bold hover:bg-slate-50 transition-all shadow-sm">
          <Download size={18} />
          Export CSV
        </button>
      </div>

      {/* Filters Bar */}
      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="space-y-2">
          <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
            <Map size={16} className="text-emerald-500" />
            Select Country
          </label>
          <select 
            value={selectedCountry}
            onChange={(e) => setSelectedCountry(e.target.value)}
            className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
          >
            <option value="All">All Countries</option>
            {countries.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
            <Target size={16} className="text-emerald-500" />
            Select Goal
          </label>
          <select 
            value={selectedGoal}
            onChange={(e) => setSelectedGoal(e.target.value)}
            className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
          >
            <option value="All">All Goals</option>
            {SDG_GOALS.map(g => <option key={g.id} value={g.id}>Goal {g.id}: {g.name}</option>)}
          </select>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
            <Calendar size={16} className="text-emerald-500" />
            Year Range
          </label>
          <div className="flex items-center gap-3">
            <input 
              type="number" 
              value={yearRange[0]}
              onChange={(e) => setYearRange([parseInt(e.target.value), yearRange[1]])}
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
            />
            <span className="text-slate-400">to</span>
            <input 
              type="number" 
              value={yearRange[1]}
              onChange={(e) => setYearRange([yearRange[0], parseInt(e.target.value)])}
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
            />
          </div>
        </div>
      </div>

      {/* Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <h3 className="text-lg font-bold text-slate-900 mb-6">
            {selectedCountry === 'All' ? 'Country Performance Comparison' : `Goal Performance in ${selectedCountry}`}
          </h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={comparisonData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#f1f5f9" />
                <XAxis type="number" domain={[0, 100]} axisLine={false} tickLine={false} />
                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} width={100} tick={{ fontSize: 12 }} />
                <Tooltip 
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="value" fill="#10b981" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <h3 className="text-lg font-bold text-slate-900 mb-6">Yearly Improvement Trends</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData}>
                <defs>
                  <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="year" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} domain={['auto', 'auto']} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Area type="monotone" dataKey="value" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorValue)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900">Raw Indicator Data</h3>
          <span className="text-sm text-slate-500">{filteredData.length} records found</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4 font-bold">Country</th>
                <th className="px-6 py-4 font-bold">Year</th>
                <th className="px-6 py-4 font-bold">Goal</th>
                <th className="px-6 py-4 font-bold">Indicator</th>
                <th className="px-6 py-4 font-bold text-right">Value</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filteredData.slice(0, 10).map((row, i) => (
                <tr key={i} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 font-medium text-slate-900">{row.country}</td>
                  <td className="px-6 py-4 text-slate-600">{row.year}</td>
                  <td className="px-6 py-4 text-slate-600">Goal {row.goal_id}</td>
                  <td className="px-6 py-4 text-slate-600">{row.indicator}</td>
                  <td className="px-6 py-4 text-right font-bold text-emerald-600">{row.value}%</td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredData.length > 10 && (
            <div className="p-4 text-center text-sm text-slate-400 border-t border-slate-100">
              Showing top 10 results. Export for full dataset.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
