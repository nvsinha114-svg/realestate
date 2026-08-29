import React, { useRef, useEffect } from 'react';

/**
 * Modern 6-Digit OTP Pin Input Component (Dark Theme)
 * Features auto-focus, digit auto-advance, backspace navigation, and clipboard paste support.
 */
const OtpInput = ({ value = '', onChange, disabled = false, hasError = false, onComplete }) => {
  const inputRefs = useRef([]);

  // Array of length 6 representing digits
  const digits = Array.from({ length: 6 }, (_, i) => value[i] || '');

  useEffect(() => {
    // Auto focus first input on mount if empty
    if (!value && inputRefs.current[0] && !disabled) {
      inputRefs.current[0].focus();
    }
  }, []);

  const handleChange = (e, index) => {
    const val = e.target.value;
    // Keep only the last character if multiple typed, and must be digit
    const digit = val.replace(/[^0-9]/g, '').slice(-1);

    const newDigits = [...digits];
    newDigits[index] = digit;
    const newValue = newDigits.join('');

    onChange(newValue);

    if (digit && index < 5 && inputRefs.current[index + 1]) {
      inputRefs.current[index + 1].focus();
    }

    if (newValue.length === 6 && onComplete) {
      onComplete(newValue);
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === 'Backspace') {
      if (!digits[index] && index > 0 && inputRefs.current[index - 1]) {
        // Clear previous digit and move focus back
        const newDigits = [...digits];
        newDigits[index - 1] = '';
        onChange(newDigits.join(''));
        inputRefs.current[index - 1].focus();
      }
    } else if (e.key === 'ArrowLeft' && index > 0) {
      inputRefs.current[index - 1].focus();
    } else if (e.key === 'ArrowRight' && index < 5) {
      inputRefs.current[index + 1].focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').replace(/[^0-9]/g, '').slice(0, 6);
    if (pastedData) {
      onChange(pastedData);
      const targetIndex = Math.min(pastedData.length, 5);
      if (inputRefs.current[targetIndex]) {
        inputRefs.current[targetIndex].focus();
      }
      if (pastedData.length === 6 && onComplete) {
        onComplete(pastedData);
      }
    }
  };

  return (
    <div className="flex items-center justify-between gap-2 sm:gap-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <input
          key={index}
          ref={(el) => (inputRefs.current[index] = el)}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={1}
          value={digits[index]}
          disabled={disabled}
          onChange={(e) => handleChange(e, index)}
          onKeyDown={(e) => handleKeyDown(e, index)}
          onPaste={handlePaste}
          className={`h-12 w-10 sm:h-14 sm:w-12 text-center text-lg sm:text-xl font-extrabold rounded-xl transition-all outline-none border ${
            hasError
              ? 'border-rose-500 bg-rose-950/40 text-rose-300 ring-2 ring-rose-500/20'
              : digits[index]
              ? 'border-cyan-400/80 bg-navy-900 text-cyan-300 ring-2 ring-cyan-500/20 shadow-glow-cyan'
              : 'border-slate-700/60 bg-navy-900/80 text-slate-100 hover:border-slate-600 focus:border-cyan-400 focus:ring-4 focus:ring-cyan-500/20'
          } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
          aria-label={`Digit ${index + 1} of verification code`}
        />
      ))}
    </div>
  );
};

export default OtpInput;
