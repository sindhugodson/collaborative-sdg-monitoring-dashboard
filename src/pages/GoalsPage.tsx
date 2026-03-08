import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Search, Info, BarChart2, ChevronRight, X } from 'lucide-react';
import { SDG_GOALS } from '../constants';
import { SDGGoal } from '../types';
import * as Icons from 'lucide-react';

export default function GoalsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGoal, setSelectedGoal] = useState<SDGGoal | null>(null);

  const filteredGoals = SDG_GOALS.filter(goal => 
    goal.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    goal.id.toString().includes(searchQuery)
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Sustainable Development Goals</h1>
          <p className="text-slate-500">Explore the 17 goals to transform our world.</p>
        </div>
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text" 
            placeholder="Search goals..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 transition-all shadow-sm"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredGoals.map((goal) => (
          <div key={goal.id}>
            <GoalCard 
              goal={goal} 
              onClick={() => setSelectedGoal(goal)}
            />
          </div>
        ))}
      </div>

      {/* Goal Detail Modal */}
      {selectedGoal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="bg-white rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl"
          >
            <div className="relative h-32" style={{ backgroundColor: selectedGoal.color }}>
              <button 
                onClick={() => setSelectedGoal(null)}
                className="absolute top-4 right-4 p-2 bg-white/20 hover:bg-white/30 text-white rounded-full transition-colors"
              >
                <X size={20} />
              </button>
              <div className="absolute -bottom-10 left-8 w-20 h-20 bg-white rounded-2xl shadow-lg flex items-center justify-center text-4xl font-bold" style={{ color: selectedGoal.color }}>
                {selectedGoal.id}
              </div>
            </div>
            
            <div className="p-8 pt-14">
              <h2 className="text-2xl font-bold text-slate-900 mb-2">{selectedGoal.name}</h2>
              <p className="text-slate-600 mb-8 leading-relaxed">
                {selectedGoal.description}
              </p>

              <div className="space-y-6">
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <h4 className="font-bold text-slate-900 mb-3 flex items-center gap-2">
                    <Info size={18} className="text-emerald-600" />
                    Key Indicators
                  </h4>
                  <ul className="space-y-2 text-sm text-slate-600">
                    <li className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                      Global progress tracking for Goal {selectedGoal.id}
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                      Regional performance metrics
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                      Annual improvement rate
                    </li>
                  </ul>
                </div>

                <div className="flex gap-4">
                  <button className="flex-1 py-3 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 transition-colors flex items-center justify-center gap-2">
                    <BarChart2 size={18} />
                    View Analytics
                  </button>
                  <button className="flex-1 py-3 bg-slate-100 text-slate-700 rounded-xl font-bold hover:bg-slate-200 transition-colors">
                    Download Report
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}

function GoalCard({ goal, onClick }: { goal: SDGGoal, onClick: () => void }) {
  // Dynamic icon selection
  const IconComponent = (Icons as any)[goal.icon] || Icons.HelpCircle;

  return (
    <motion.div 
      whileHover={{ y: -5 }}
      onClick={onClick}
      className="group cursor-pointer bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-xl transition-all overflow-hidden"
    >
      <div className="h-2" style={{ backgroundColor: goal.color }}></div>
      <div className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="text-3xl font-black opacity-20" style={{ color: goal.color }}>
            {goal.id.toString().padStart(2, '0')}
          </div>
          <div className="p-2 rounded-xl bg-slate-50 text-slate-400 group-hover:bg-emerald-50 group-hover:text-emerald-600 transition-colors">
            <IconComponent size={24} />
          </div>
        </div>
        <h3 className="text-lg font-bold text-slate-900 mb-2 group-hover:text-emerald-700 transition-colors">
          {goal.name}
        </h3>
        <p className="text-sm text-slate-500 line-clamp-2 mb-4 leading-relaxed">
          {goal.description}
        </p>
        <div className="flex items-center text-emerald-600 text-sm font-bold gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          Learn More
          <ChevronRight size={16} />
        </div>
      </div>
    </motion.div>
  );
}
