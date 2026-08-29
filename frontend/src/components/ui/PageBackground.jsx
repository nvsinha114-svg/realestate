import React from 'react';

/**
 * Premium Dark PropTech Global PageBackground Component
 * Single Source of Truth for Page Backgrounds
 *
 * Props:
 * - children: ReactNode
 * - variant: 'default' | 'ai' | 'auth'
 * - className: string
 */
const PageBackground = ({ children, variant = 'default', className = '' }) => {
  const isAi = variant === 'ai';
  const isAuth = variant === 'auth';

  return (
    <div className={`relative min-h-screen overflow-hidden bg-[#07111F] text-slate-100 ${className}`}>
      
      {/* 1. Base Radial Gradient Background Layer */}
      <div
        className="absolute inset-0 pointer-events-none -z-20"
        style={{
          background: isAuth
            ? `radial-gradient(circle at 15% 15%, rgba(56, 189, 248, 0.18), transparent 35%),
               radial-gradient(circle at 85% 25%, rgba(99, 102, 241, 0.16), transparent 35%),
               radial-gradient(circle at 50% 90%, rgba(139, 92, 246, 0.12), transparent 40%),
               #07111F`
            : isAi
            ? `radial-gradient(circle at 20% 10%, rgba(139, 92, 246, 0.22), transparent 38%),
               radial-gradient(circle at 80% 20%, rgba(56, 189, 248, 0.20), transparent 38%),
               radial-gradient(circle at 50% 95%, rgba(99, 102, 241, 0.15), transparent 40%),
               #07111F`
            : `radial-gradient(circle at 15% 15%, rgba(56, 189, 248, 0.15), transparent 30%),
               radial-gradient(circle at 85% 20%, rgba(99, 102, 241, 0.16), transparent 32%),
               radial-gradient(circle at 50% 90%, rgba(139, 92, 246, 0.10), transparent 35%),
               #07111F`
        }}
      />

      {/* 2. Dark Architectural 48px x 48px Grid Layer */}
      <div
        className="absolute inset-0 pointer-events-none -z-10"
        style={{
          backgroundImage: `linear-gradient(rgba(148, 163, 184, 0.035) 1px, transparent 1px),
                            linear-gradient(90deg, rgba(148, 163, 184, 0.035) 1px, transparent 1px)`,
          backgroundSize: '48px 48px'
        }}
      />

      {/* 3. Ambient Floating Glowing Orbs */}
      <div className="absolute inset-0 pointer-events-none -z-10 overflow-hidden">
        {/* Orb 1: Top-Left Cyan Glow */}
        <div
          className={`absolute -top-32 left-1/4 -translate-x-1/2 w-[700px] h-[400px] rounded-full blur-[140px] animate-floatGentle opacity-50 ${
            isAi ? 'bg-purple-500/25' : isAuth ? 'bg-cyan-400/30' : 'bg-cyan-500/20'
          }`}
        />

        {/* Orb 2: Top-Right Indigo Glow */}
        <div
          className={`absolute top-10 right-1/4 translate-x-1/2 w-[600px] h-[350px] rounded-full blur-[140px] animate-floatGentle-delay opacity-45 ${
            isAi ? 'bg-cyan-400/30' : isAuth ? 'bg-indigo-500/25' : 'bg-indigo-500/20'
          }`}
        />

        {/* Orb 3: Bottom-Center Purple Glow */}
        <div
          className={`absolute -bottom-40 left-1/2 -translate-x-1/2 w-[800px] h-[450px] rounded-full blur-[150px] animate-floatGentle opacity-40 ${
            isAi ? 'bg-indigo-500/30' : 'bg-purple-600/20'
          }`}
        />
      </div>

      {/* 4. Main Content Container Layer */}
      <div className="relative z-10 flex flex-col min-h-screen">
        {children}
      </div>
    </div>
  );
};

export default PageBackground;
