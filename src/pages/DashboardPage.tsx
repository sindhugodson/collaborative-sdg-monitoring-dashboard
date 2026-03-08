import React, { useState, useEffect } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  LineChart, Line, PieChart, Pie, Cell, Legend 
} from 'recharts';
import { Users, Globe, Activity, Database, TrendingUp, TrendingDown } from 'lucide-react';
import { DashboardStats, SDGData } from '../types';
import { SDG_GOALS } from '../constants';
import { cn } from '../lib/utils';

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [data, setData] = useState<SDGData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, dataRes] = await Promise.all([
          fetch('/api/stats'),
          fetch('/api/sdg-data')
        ]);
        const statsJson = await statsRes.json();
        const dataJson = await dataRes.json();
        setStats(statsJson);
        setData(dataJson);
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <div className="flex items-center justify-center h-64">Loading Dashboard...</div>;

  // Process data for charts
  const progressByGoal = SDG_GOALS.map(goal => {
    const goalData = data.filter(d => d.goal_id === goal.id);
    const avg = goalData.length > 0 
      ? goalData.reduce((acc, curr) => acc + curr.value, 0) / goalData.length 
      : 0;
    return {
      name: `Goal ${goal.id}`,
      fullName: goal.name,
      value: parseFloat(avg.toFixed(1)),
      color: goal.color
    };
  });

  const yearlyProgress = Array.from(new Set(data.map(d => d.year))).sort().map(year => {
    const yearData = data.filter(d => d.year === year);
    const avg = yearData.reduce((acc, curr) => acc + curr.value, 0) / yearData.length;
    return {
      year,
      progress: parseFloat(avg.toFixed(1))
    };
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Global SDG Overview</h1>
          <p className="text-slate-500">Real-time monitoring of sustainability indicators worldwide.</p>
        </div>
        <div className="flex items-center gap-2 text-sm font-medium text-slate-500 bg-white px-4 py-2 rounded-lg border border-slate-200">
          <Activity size={16} className="text-emerald-500" />
          Last updated: {new Date().toLocaleDateString()}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          icon={Database} 
          label="Total Indicators" 
          value={stats?.indicators || 0} 
          trend="+4%" 
          positive={true} 
        />
        <StatCard 
          icon={Globe} 
          label="Countries Covered" 
          value={stats?.countries || 0} 
          trend="Global" 
          positive={true} 
        />
        <StatCard 
          icon={Users} 
          label="Active Contributors" 
          value={stats?.contributions || 0} 
          trend="+12" 
          positive={true} 
        />
        <StatCard 
          icon={TrendingUp} 
          label="Global Progress" 
          value={`${stats?.globalProgress || 0}%`} 
          trend="+2.1%" 
          positive={true} 
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Bar Chart: Progress by Goal */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <h3 className="text-lg font-bold text-slate-900 mb-6">Progress by Goal (%)</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={progressByGoal}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12 }} domain={[0, 100]} />
                <Tooltip 
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  formatter={(value: number, name: string, props: any) => [value, props.payload.fullName]}
                />
                <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                  {progressByGoal.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Line Chart: Yearly Trends */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <h3 className="text-lg font-bold text-slate-900 mb-6">Global Progress Trends</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={yearlyProgress}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="year" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} domain={['auto', 'auto']} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Line 
                  type="monotone" 
                  dataKey="progress" 
                  stroke="#10b981" 
                  strokeWidth={3} 
                  dot={{ r: 4, fill: '#10b981', strokeWidth: 2, stroke: '#fff' }}
                  activeDot={{ r: 6, strokeWidth: 0 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Goal Distribution Pie Chart */}
      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
        <h3 className="text-lg font-bold text-slate-900 mb-6">Goal Performance Distribution</h3>
        <div className="grid md:grid-cols-2 gap-8 items-center">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={progressByGoal}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {progressByGoal.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {progressByGoal.slice(0, 8).map((goal, i) => (
              <div key={i} className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: goal.color }}></div>
                <span className="text-xs font-medium text-slate-600 truncate">{goal.fullName}</span>
              </div>
            ))}
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-emerald-600">+ 9 more goals</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, trend, positive }: { icon: any, label: string, value: string | number, trend: string, positive: boolean }) {
  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div className="p-2 bg-slate-50 text-slate-500 rounded-lg">
          <Icon size={20} />
        </div>
        <div className={cn(
          "flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-full",
          positive ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"
        )}>
          {positive ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
          {trend}
        </div>
      </div>
      <div className="text-2xl font-bold text-slate-900 mb-1">{value}</div>
      <div className="text-sm text-slate-500 font-medium">{label}</div>
    </div>
  );
}
