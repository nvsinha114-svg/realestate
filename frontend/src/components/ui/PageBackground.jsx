import React from 'react';

/**
 * Unified PropTech Global PageBackground Component
 *
 * Provides layered ambient background with soft radial gradients, 40px architectural grid,
 * and slow floating gradient glow orbs.
 *
 * Props:
 * - children: ReactNode
 * - variant: 'default' | 'ai' | 'auth'
 * - className: string
 */
const PageBackground = ({ children, variant = 'default', className = '' }) => {
  // Variant specific orb color enhancements
  const isAi = variant === 'ai';
  const isAuth = variant === 'auth';

  return (
    <div className={`relative min-h-screen overflow-hidden bg-slate-100/90 text-slate-900 ${className}`}>
      
      {/* 1. Base Radial Gradient Background Layer */}
      <div
        className="absolute inset-0 pointer-events-none -z-20"
        style={{
          background: isAuth
            ? `radial-gradient(circle at 15% 15%, rgba(14, 165, 233, 0.16), transparent 35%),
               radial-gradient(circle at 85% 25%, rgba(99, 102, 241, 0.14), transparent 35%),
               radial-gradient(circle at 50% 90%, rgba(15, 23, 42, 0.08), transparent 40%),
               #f1f5f9`
            : isAi
            ? `radial-gradient(circle at 20% 10%, rgba(99, 102, 241, 0.18), transparent 35%),
               radial-gradient(circle at 80% 20%, rgba(14, 165, 233, 0.16), transparent 35%),
               radial-gradient(circle at 50% 95%, rgba(129, 140, 248, 0.12), transparent 40%),
               #f1f5f9`
            : `radial-gradient(circle at 10% 10%, rgba(14, 165, 233, 0.12), transparent 30%),
               radial-gradient(circle at 90% 20%, rgba(99, 102, 241, 0.10), transparent 30%),
               radial-gradient(circle at 50% 100%, rgba(14, 165, 233, 0.08), transparent 35%),
               #f1f5f9`
        }}
      />

      {/* 2. Architectural 40px x 40px Grid Layer */}
      <div
        className="absolute inset-0 pointer-events-none -z-10"
        style={{
          backgroundImage: `linear-gradient(rgba(15, 23, 42, 0.035) 1px, transparent 1px),
                            linear-gradient(90deg, rgba(15, 23, 42, 0.035) 1px, transparent 1px)`,
          backgroundSize: '40px 40px'
        }}
      />

      {/* 3. Ambient Floating Gradient Glow Orbs */}
      <div className="absolute inset-0 pointer-events-none -z-10 overflow-hidden">
        {/* Orb 1: Top-Left Sky/Blue Glow */}
        <div
          className={`absolute -top-24 left-1/4 -translate-x-1/2 w-[650px] h-[350px] rounded-full blur-[130px] animate-floatGentle opacity-70 ${
            isAi ? 'bg-indigo-300/40' : isAuth ? 'bg-sky-400/25' : 'bg-sky-300/30'
          }`}
        />

        {/* Orb 2: Top-Right Indigo Glow */}
        <div
          className={`absolute top-10 right-1/4 translate-x-1/2 w-[550px] h-[320px] rounded-full blur-[130px] animate-floatGentle-delay opacity-60 ${
            isAi ? 'bg-sky-400/40' : isAuth ? 'bg-indigo-400/30' : 'bg-indigo-300/25'
          }`}
        />

        {/* Orb 3: Bottom-Center Cyan Glow */}
        <div
          className={`absolute -bottom-32 left-1/2 -translate-x-1/2 w-[750px] h-[400px] rounded-full blur-[140px] animate-floatGentle opacity-50 ${
            isAi ? 'bg-blue-300/35' : 'bg-cyan-200/30'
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
