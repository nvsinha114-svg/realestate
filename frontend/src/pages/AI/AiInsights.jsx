import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, TrendingUp, FileText, ArrowLeftRight, FilePlus, MessageSquare, ArrowRight } from 'lucide-react';

const AiInsights = () => {
  const tools = [
    {
      name: 'AI Investment Analyzer',
      desc: 'Calculate yields and net cash flows deterministically in the JVM, then analyze ratings and pros/cons via LLM.',
      path: '/dashboard/investment-analyzer',
      color: 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30',
      textColor: 'text-emerald-400',
      bgColor: 'glass-card-dark hover:border-emerald-500/40',
      icon: TrendingUp
    },
    {
      name: 'AI Legal Reviewer',
      desc: 'Upload deed texts or lease agreements to identify summaries, flag risks, and track legal verification clauses.',
      path: '/dashboard/document-analysis',
      color: 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30',
      textColor: 'text-indigo-400',
      bgColor: 'glass-card-dark hover:border-indigo-500/40',
      icon: FileText
    },
    {
      name: 'AI Property Compare',
      desc: 'Compare multiple property listings side-by-side to discover best-value deals using automated metrics.',
      path: '/dashboard/compare',
      color: 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30',
      textColor: 'text-cyan-400',
      bgColor: 'glass-card-dark hover:border-cyan-500/40',
      icon: ArrowLeftRight
    },
    {
      name: 'AI Description Writer',
      desc: 'Auto-generate engaging sales descriptions, catchy selling titles, and highlight bullets for your properties.',
      path: '/dashboard/description-generator',
      color: 'bg-amber-500/20 text-amber-400 border border-amber-500/30',
      textColor: 'text-amber-400',
      bgColor: 'glass-card-dark hover:border-amber-500/40',
      icon: FilePlus
    },
    {
      name: 'AI Real Estate Copilot',
      desc: 'Interactive chat agent tailored for real estate inquiries, property ROI calculations, and market advice.',
      path: '/dashboard/ai-assistant',
      color: 'bg-purple-500/20 text-purple-300 border border-purple-500/30',
      textColor: 'text-purple-300',
      bgColor: 'glass-card-dark hover:border-purple-500/40',
      icon: MessageSquare
    }
  ];

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header */}
      <div className="rounded-3xl bg-navy-900/90 p-6 sm:p-8 text-white shadow-soft-lg relative overflow-hidden bg-grid-dark border border-slate-700/60">
        <div className="flex items-center space-x-2 text-xs font-bold text-purple-400 uppercase tracking-wider mb-2">
          <Sparkles className="h-4 w-4 text-purple-400" />
          <span>AuraReal AI Suite</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-100">AI Intelligence Workbench</h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-2xl leading-relaxed font-medium">
          Access specialized AI agents and financial valuation models to streamline property due diligence, legal risk assessment, and marketing.
        </p>
      </div>

      {/* Grid of Tools */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {tools.map((tool) => (
          <Link
            key={tool.name}
            to={tool.path}
            className={`group rounded-3xl p-6 shadow-soft transition-all duration-300 flex flex-col justify-between space-y-6 border border-slate-700/40 ${tool.bgColor}`}
          >
            <div className="space-y-4">
              <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${tool.color} shadow-md group-hover:scale-110 transition-transform`}>
                <tool.icon className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-100 group-hover:text-cyan-400 transition">{tool.name}</h3>
                <p className="text-xs text-slate-400 leading-relaxed mt-1.5 font-medium">{tool.desc}</p>
              </div>
            </div>

            <div className={`flex items-center text-xs font-bold ${tool.textColor} group-hover:translate-x-1 transition-transform pt-2 border-t border-slate-800/80`}>
              <span>Launch Tool</span>
              <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default AiInsights;
