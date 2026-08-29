import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, TrendingUp, FileText, ArrowLeftRight, FilePlus, MessageSquare, ArrowRight } from 'lucide-react';

const AiInsights = () => {
  const tools = [
    {
      name: 'AI Investment Analyzer',
      desc: 'Calculate yields and net cash flows deterministically in the JVM, then analyze ratings and pros/cons via LLM.',
      path: '/dashboard/investment-analyzer',
      color: 'bg-emerald-500',
      textColor: 'text-emerald-700',
      bgColor: 'glass-card hover:border-emerald-300',
      borderColor: 'border-emerald-100',
      icon: TrendingUp
    },
    {
      name: 'AI Legal Reviewer',
      desc: 'Upload deed texts or lease agreements to identify summaries, flag risks, and track legal verification clauses.',
      path: '/dashboard/document-analysis',
      color: 'bg-indigo-500',
      textColor: 'text-indigo-700',
      bgColor: 'glass-card hover:border-indigo-300',
      borderColor: 'border-indigo-100',
      icon: FileText
    },
    {
      name: 'AI Property Compare',
      desc: 'Compare multiple property listings side-by-side to discover best-value deals using automated metrics.',
      path: '/dashboard/compare',
      color: 'bg-sky-500',
      textColor: 'text-sky-700',
      bgColor: 'glass-card hover:border-sky-300',
      borderColor: 'border-sky-100',
      icon: ArrowLeftRight
    },
    {
      name: 'AI Description Writer',
      desc: 'Auto-generate engaging sales descriptions, catchy selling titles, and highlight bullets for your properties.',
      path: '/dashboard/description-generator',
      color: 'bg-amber-500',
      textColor: 'text-amber-700',
      bgColor: 'glass-card hover:border-amber-300',
      borderColor: 'border-amber-100',
      icon: FilePlus
    },
    {
      name: 'AI Real Estate Copilot',
      desc: 'Interactive chat agent tailored for real estate inquiries, property ROI calculations, and market advice.',
      path: '/dashboard/ai-assistant',
      color: 'bg-primary-600',
      textColor: 'text-primary-700',
      bgColor: 'glass-card hover:border-primary-300',
      borderColor: 'border-primary-100',
      icon: MessageSquare
    }
  ];

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header */}
      <div className="rounded-3xl bg-navy-900 p-6 sm:p-8 text-white shadow-soft-lg relative overflow-hidden bg-grid-dark border border-white/10">
        <div className="flex items-center space-x-2 text-xs font-bold text-primary-300 uppercase tracking-wider mb-2">
          <Sparkles className="h-4 w-4 text-primary-400" />
          <span>AuraReal AI Suite</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">AI Intelligence Workbench</h1>
        <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl leading-relaxed">
          Access specialized AI agents and financial valuation models to streamline property due diligence, legal risk assessment, and marketing.
        </p>
      </div>

      {/* Grid of Tools */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {tools.map((tool) => (
          <Link
            key={tool.name}
            to={tool.path}
            className={`group rounded-3xl p-6 shadow-soft transition-all duration-300 flex flex-col justify-between space-y-6 ${tool.bgColor}`}
          >
            <div className="space-y-4">
              <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${tool.color} text-white shadow-md group-hover:scale-110 transition-transform`}>
                <tool.icon className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 group-hover:text-primary-600 transition">{tool.name}</h3>
                <p className="text-xs text-slate-500 leading-relaxed mt-1.5 font-medium">{tool.desc}</p>
              </div>
            </div>

            <div className={`flex items-center text-xs font-bold ${tool.textColor} group-hover:translate-x-1 transition-transform pt-2 border-t border-slate-200/50`}>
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
