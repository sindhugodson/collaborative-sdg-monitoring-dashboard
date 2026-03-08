import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Globe, Target, BarChart3, Users, ShieldCheck } from 'lucide-react';
import { motion } from 'motion/react';
import { SDG_GOALS } from '../constants';

export default function HomePage() {
  return (
    <div className="max-w-6xl mx-auto">
      {/* Hero Section */}
      <section className="py-12 md:py-20 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          <span className="inline-block px-4 py-1.5 mb-6 text-sm font-semibold tracking-wide text-emerald-700 uppercase bg-emerald-100 rounded-full">
            Global Progress Tracking
          </span>
          <h1 className="text-4xl md:text-6xl font-extrabold text-slate-900 mb-6 leading-tight">
            Collaborative SDG <br />
            <span className="text-emerald-600">Monitoring Dashboard</span>
          </h1>
          <p className="text-lg text-slate-600 mb-10 max-w-2xl mx-auto leading-relaxed">
            A professional platform designed to track, visualize, and collaborate on the 17 Sustainable Development Goals using open data. Empowering communities to drive global change.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link 
              to="/dashboard" 
              className="px-8 py-4 bg-emerald-600 text-white rounded-xl font-bold text-lg shadow-xl shadow-emerald-200 hover:bg-emerald-700 hover:-translate-y-1 transition-all flex items-center gap-2"
            >
              Open Dashboard
              <ArrowRight size={20} />
            </Link>
            <Link 
              to="/goals" 
              className="px-8 py-4 bg-white text-slate-700 border border-slate-200 rounded-xl font-bold text-lg hover:bg-slate-50 transition-all"
            >
              Explore Goals
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Features Grid */}
      <section className="py-16 grid md:grid-cols-3 gap-8">
        <FeatureCard 
          icon={Globe} 
          title="Open Data Integration" 
          description="Real-time data visualization from global open datasets tracking 17 critical indicators."
        />
        <FeatureCard 
          icon={BarChart3} 
          title="Advanced Analytics" 
          description="Compare countries, analyze trends, and monitor progress over time with interactive charts."
        />
        <FeatureCard 
          icon={Users} 
          title="Community Collaboration" 
          description="Submit observations, share insights, and collaborate with experts worldwide."
        />
      </section>

      {/* About SDGs */}
      <section className="py-16 bg-white rounded-3xl p-8 md:p-12 border border-slate-100 shadow-sm">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-3xl font-bold text-slate-900 mb-6">Why Monitoring SDGs Matters?</h2>
            <p className="text-slate-600 mb-6 leading-relaxed">
              The Sustainable Development Goals (SDGs) are a universal call to action to end poverty, protect the planet, and ensure that by 2030 all people enjoy peace and prosperity.
            </p>
            <ul className="space-y-4">
              {[
                "Evidence-based decision making",
                "Accountability for governments and institutions",
                "Identifying gaps in resource allocation",
                "Mobilizing community action and awareness"
              ].map((item, i) => (
                <li key={i} className="flex items-center gap-3 text-slate-700 font-medium">
                  <ShieldCheck className="text-emerald-500" size={20} />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {SDG_GOALS.slice(0, 16).map((goal) => (
              <div 
                key={goal.id} 
                className="aspect-square rounded-lg flex items-center justify-center text-white font-bold text-xl"
                style={{ backgroundColor: goal.color }}
              >
                {goal.id}
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

function FeatureCard({ icon: Icon, title, description }: { icon: any, title: string, description: string }) {
  return (
    <div className="p-8 bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
      <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center mb-6">
        <Icon size={24} />
      </div>
      <h3 className="text-xl font-bold text-slate-900 mb-3">{title}</h3>
      <p className="text-slate-600 leading-relaxed">{description}</p>
    </div>
  );
}
