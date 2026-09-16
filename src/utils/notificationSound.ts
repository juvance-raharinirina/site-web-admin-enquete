// Real-time audio chime & browser notification utility for Orion Field Survey System

let audioCtx: AudioContext | null = null;

/**
 * Checks if sound notifications are enabled in user preferences (default: true)
 */
export const isSoundNotificationEnabled = (): boolean => {
  try {
    const val = localStorage.getItem('orion_sound_notifications_enabled');
    return val !== 'false';
  } catch {
    return true;
  }
};

/**
 * Toggles or sets sound notifications preference
 */
export const setSoundNotificationEnabled = (enabled: boolean): void => {
  try {
    localStorage.setItem('orion_sound_notifications_enabled', enabled ? 'true' : 'false');
  } catch {
    // ignore
  }
};

/**
 * Plays a pleasant, professional crystal notification chime using Web Audio API.
 * Zero external assets needed, ultra-fast and crisp.
 */
export const playNotificationChime = (forcePlay: boolean = false): void => {
  if (!forcePlay && !isSoundNotificationEnabled()) {
    return;
  }

  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;

    if (!audioCtx || audioCtx.state === 'closed') {
      audioCtx = new AudioContextClass();
    }

    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }

    const now = audioCtx.currentTime;

    // Harmonic bell sequence: C6 (1046.5Hz) -> E6 (1318.5Hz) -> G6 (1567.98Hz)
    const notes = [
      { freq: 1046.5, time: now, duration: 0.28 },
      { freq: 1318.5, time: now + 0.08, duration: 0.32 },
      { freq: 1567.98, time: now + 0.16, duration: 0.45 },
    ];

    notes.forEach(({ freq, time, duration }) => {
      if (!audioCtx) return;

      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      // Sine wave with soft attack and exponential decay for a clean bell sound
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, time);

      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.exponentialRampToValueAtTime(0.18, time + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

      osc.connect(gain);
      gain.connect(audioCtx.destination);

      osc.start(time);
      osc.stop(time + duration);
    });
  } catch (err) {
    console.warn('Notification sound notice:', err);
  }
};

/**
 * Request browser desktop push notification permission
 */
export const requestDesktopNotificationPermission = async (): Promise<NotificationPermission> => {
  if (!('Notification' in window)) {
    return 'denied';
  }
  try {
    const perm = await Notification.requestPermission();
    return perm;
  } catch {
    return 'default';
  }
};

/**
 * Returns current browser notification permission status
 */
export const getDesktopNotificationPermission = (): NotificationPermission => {
  if (!('Notification' in window)) return 'denied';
  return Notification.permission;
};

/**
 * Shows native desktop notification (useful when surveyor syncs or user is on another tab)
 */
export const showDesktopNotification = (
  title: string,
  body: string,
  onClick?: () => void
): void => {
  try {
    if (!('Notification' in window) || Notification.permission !== 'granted') {
      return;
    }

    const notif = new Notification(title, {
      body,
      icon: '/favicon.ico',
      tag: 'orion-survey-alert',
      silent: true, // We already play our custom synthesized chime
    });

    if (onClick) {
      notif.onclick = () => {
        window.focus();
        onClick();
        notif.close();
      };
    }

    setTimeout(() => {
      try {
        notif.close();
      } catch {}
    }, 6000);
  } catch (err) {
    console.warn('Desktop notification notice:', err);
  }
};
