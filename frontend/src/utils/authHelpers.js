/**
 * Utility functions for Authentication UX/UI
 */

/**
 * Masks an email address for privacy display on OTP screens.
 * Examples:
 * - "john.doe@gmail.com" -> "j***e@gmail.com"
 * - "name@example.com"   -> "n***e@example.com"
 * - "ab@gmail.com"       -> "a*@gmail.com"
 * - "a@gmail.com"        -> "a***@gmail.com"
 */
export const maskEmail = (email) => {
  if (!email || typeof email !== 'string') return '';
  const parts = email.trim().split('@');
  if (parts.length !== 2) return email;

  const [username, domain] = parts;
  if (username.length <= 1) {
    return `${username}***@${domain}`;
  }
  if (username.length === 2) {
    return `${username[0]}*@${domain}`;
  }

  const firstChar = username[0];
  const lastChar = username[username.length - 1];
  const maskedMiddle = '*'.repeat(Math.min(username.length - 2, 4));

  return `${firstChar}${maskedMiddle}${lastChar}@${domain}`;
};

/**
 * Formats backend technical errors or exception messages into clean,
 * friendly user-facing messages.
 */
export const formatAuthErrorMessage = (error, defaultMessage = 'An unexpected error occurred. Please try again.') => {
  if (!error) return defaultMessage;

  const message = typeof error === 'string' ? error : error.message || defaultMessage;
  const lowerMsg = message.toLowerCase();

  if (lowerMsg.includes('invalid otp') || lowerMsg.includes('incorrect otp') || lowerMsg.includes('wrong code')) {
    return 'Invalid verification code. Please check the code in your email and try again.';
  }

  if (lowerMsg.includes('expired')) {
    return 'This verification code has expired. Please request a new code.';
  }

  if (lowerMsg.includes('attempts') || lowerMsg.includes('too many')) {
    return 'Too many failed attempts. Please wait a few minutes or request a new code.';
  }

  if (lowerMsg.includes('cooldown') || lowerMsg.includes('wait') || lowerMsg.includes('rate limit')) {
    return 'Please wait a moment before requesting another verification code.';
  }

  if (lowerMsg.includes('invalid credentials') || lowerMsg.includes('bad credentials') || lowerMsg.includes('incorrect password') || lowerMsg.includes('user not found')) {
    return 'Incorrect email or password. Please check your details and try again.';
  }

  if (lowerMsg.includes('already exists') || lowerMsg.includes('email taken') || lowerMsg.includes('duplicate')) {
    return 'An account with this email address or username already exists. Try signing in instead.';
  }

  if (lowerMsg.includes('unverified') || lowerMsg.includes('not verified')) {
    return 'Your email address is not verified yet. Please complete email verification.';
  }

  if (lowerMsg.includes('failed to send') || lowerMsg.includes('brevo') || lowerMsg.includes('email service')) {
    return 'Unable to send verification email at this moment. Please try again shortly.';
  }

  if (lowerMsg.includes('networkerror') || lowerMsg.includes('fetch failed') || lowerMsg.includes('failed to fetch')) {
    return 'Network connection issue. Please check your internet connection and try again.';
  }

  return message;
};
