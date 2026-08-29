import React, { useRef, useEffect } from 'react';

/**
 * Modern 6-Digit OTP Pin Input Component
 *
 * Props:
 * - value: string (e.g. "123456" or "")
 * - onChange: (newValue: string) => void
 * - length: number (default 6)
 * - disabled: boolean
 * - hasError: boolean
 * - onComplete: (otpValue: string) => void (optional trigger on 6th digit)
 */
const OtpInput = ({
  value = '',
  onChange,
  length = 6,
  disabled = false,
  hasError = false,
  onComplete,
}) => {
  const inputRefs = useRef([]);

  // Auto-focus first box on initial render
  useEffect(() => {
    if (!disabled && inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }
  }, [disabled]);

  const digits = Array.from({ length }, (_, i) => value[i] || '');

  const focusInput = (index) => {
    if (index >= 0 && index < length && inputRefs.current[index]) {
      inputRefs.current[index].focus();
      inputRefs.current[index].select();
    }
  };

  const handleInputChange = (e, index) => {
    const rawVal = e.target.value;
    // Only take the last entered character if multiple, or single digit
    const digit = rawVal.replace(/[^0-9]/g, '').slice(-1);

    const newDigits = [...digits];
    newDigits[index] = digit;
    const newValue = newDigits.join('');

    onChange(newValue);

    if (digit) {
      // Auto-advance to next input box if not at end
      if (index < length - 1) {
        focusInput(index + 1);
      } else if (newValue.length === length && onComplete) {
        onComplete(newValue);
      }
    }
  };

  const handleKeyDown = (e, index) => {
    if (disabled) return;

    if (e.key === 'Backspace') {
      if (!digits[index] && index > 0) {
        // Current box is empty, move focus back to previous box and clear it
        e.preventDefault();
        const newDigits = [...digits];
        newDigits[index - 1] = '';
        const newValue = newDigits.join('');
        onChange(newValue);
        focusInput(index - 1);
      } else if (digits[index]) {
        // Clear current box digit
        const newDigits = [...digits];
        newDigits[index] = '';
        const newValue = newDigits.join('');
        onChange(newValue);
      }
    } else if (e.key === 'ArrowLeft' && index > 0) {
      e.preventDefault();
      focusInput(index - 1);
    } else if (e.key === 'ArrowRight' && index < length - 1) {
      e.preventDefault();
      focusInput(index + 1);
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    if (disabled) return;

    const pastedData = e.clipboardData.getData('text');
    const pastedDigits = pastedData.replace(/[^0-9]/g, '').slice(0, length);

    if (pastedDigits) {
      onChange(pastedDigits);
      // Focus the input corresponding to pasted length or last box
      const targetIndex = Math.min(pastedDigits.length, length - 1);
      focusInput(targetIndex);

      if (pastedDigits.length === length && onComplete) {
        onComplete(pastedDigits);
      }
    }
  };

  return (
    <div className="flex items-center justify-center gap-1.5 sm:gap-2.5 my-4 select-none">
      {digits.map((digit, index) => {
        const isFilled = Boolean(digit);

        return (
          <input
            key={index}
            ref={(el) => (inputRefs.current[index] = el)}
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={1}
            value={digit}
            disabled={disabled}
            onChange={(e) => handleInputChange(e, index)}
            onKeyDown={(e) => handleKeyDown(e, index)}
            onPaste={handlePaste}
            aria-label={`Digit ${index + 1} of ${length}`}
            className={`
              w-10 h-12 sm:w-12 sm:h-14
              text-center text-xl sm:text-2xl font-bold font-mono rounded-xl border
              transition-all duration-200 outline-none
              ${
                disabled
                  ? 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed'
                  : hasError
                  ? 'bg-red-50/50 border-red-300 text-red-700 focus:border-red-500 focus:ring-4 focus:ring-red-100'
                  : isFilled
                  ? 'bg-primary-50/30 border-primary-400 text-primary-900 shadow-sm'
                  : 'bg-white border-gray-250 text-gray-900 hover:border-gray-400'
              }
              focus:border-primary-500 focus:ring-4 focus:ring-primary-100 focus:scale-105 focus:z-10
            `}
          />
        );
      })}
    </div>
  );
};

export default OtpInput;
