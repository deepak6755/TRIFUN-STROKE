/**
 * Lightweight Haptic Feedback utility for Mobile App & Mobile Web browsers.
 * Seamlessly checks for navigator.vibrate support and provides subtle tactile cues.
 */

export const triggerHaptic = (type: 'tap' | 'light' | 'medium' | 'heavy' | 'success' | 'warning' | 'victory' = 'tap') => {
  if (typeof window === 'undefined' || !('navigator' in window) || !('vibrate' in navigator)) {
    return;
  }

  try {
    switch (type) {
      case 'tap':
      case 'light':
        navigator.vibrate(10);
        break;
      case 'medium':
        navigator.vibrate(22);
        break;
      case 'heavy':
        navigator.vibrate(40);
        break;
      case 'success':
        navigator.vibrate([15, 30, 20]);
        break;
      case 'warning':
        navigator.vibrate([30, 40, 30]);
        break;
      case 'victory':
        navigator.vibrate([40, 60, 40, 60, 80]);
        break;
      default:
        navigator.vibrate(10);
    }
  } catch {
    // Ignore unsupported devices silently
  }
};
