import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, TrendingUp, FileText, ArrowLeftRight, FilePlus, MessageSquare } from 'lucide-react';

const AiInsights = () => {
  const tools = [
    {
      name: 'AI Investment Analyzer',
      desc: 'Calculate yields and net cash flows deterministically in the JVM, then analyze ratings and pros/cons via LLM.',
      path: '/dashboard/investment-analyzer',
      color: 'bg-emerald-500',
      textColor: 'text-emerald-700',
      bgColor: 'bg-emerald-50/50 hover:bg-emerald-50',
      borderColor: 'border-emerald-100',
      icon: TrendingUp
    },
    {
      name: 'AI Legal Reviewer',
      desc: 'Upload deed texts or lease agreements to identify summaries, flag risks, and track legal verification clauses.',
      path: '/dashboard/document-analysis',
      color: 'bg-indigo-500',
      textColor: 'text-indigo-700',
      bgColor: 'bg-indigo-50/50 hover:bg-indigo-50',
      borderColor: 'border-indigo-100',
      icon: FileText
    },
    {
      name: 'AI Property Comparison',
      desc: 'Add up to 3 listings side-by-side to automatically construct comparison tables and generate value scores.',
      path: '/dashboard/compare',
      color: 'bg-primary-500',
      textColor: 'text-primary-700',
      bgColor: 'bg-primary-50/50 hover:bg-primary-50',
      borderColor: 'border-primary-100',
      icon: ArrowLeftRight
    },
    {
      name: 'AI Marketing Copywriter',
      desc: 'Auto-generate catchy advertising titles and professional listing descriptions from existing property parameters.',
      path: '/dashboard/description-generator',
      color: 'bg-amber-500',
      textColor: 'text-amber-700',
      bgColor: 'bg-amber-50/50 hover:bg-amber-50',
      borderColor: 'border-amber-100',
      icon: FilePlus
    },
    {
      name: 'AI Chat Copilot',
      desc: 'Ask questions about pricing trends, mortgage parameters, and risk elements in a responsive chat screen.',
      path: '/dashboard/ai-assistant',
      color: 'bg-rose-500',
      textColor: 'text-rose-700',
      bgColor: 'bg-rose-50/50 hover:bg-rose-50',
      borderColor: 'border-rose-100',
      icon: MessageSquare
    }
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">AI Insights Toolkit</h2>
        <p className="text-gray-500 text-sm">Deploy automated analytics, evaluate investment viability, and verify document status.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {tools.map((t) => (
          <Link
            key={t.name}
            to={t.path}
            className={`rounded-3xl border ${t.borderColor} ${t.bgColor} p-6 shadow-sm flex items-start gap-4 transition hover:shadow-md`}
          >
            <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${t.color} text-white shadow-md shrink-0`}>
              <t.icon className="h-6 w-6" />
            </div>
            <div className="space-y-1">
              <h3 className={`font-extrabold text-sm ${t.textColor} flex items-center`}>
                {t.name}
                <Sparkles className="ml-1.5 h-3.5 w-3.5 opacity-70" />
              </h3>
              <p className="text-xs text-gray-600 leading-relaxed mt-1">
                {t.desc}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default AiInsights;
