'use strict';

/**
 * Utility functions for session, cookies, and validation
 */

// ========== SESSION & COOKIES ==========

const SessionStorage = {
  set: (key, value, days = 30) => {
    try {
      const data = {
        value: value,
        expiry: new Date().getTime() + (days * 24 * 60 * 60 * 1000)
      };
      sessionStorage.setItem(key, JSON.stringify(data));
      // Also set cookie
      Cookies.set(key, value, days);
    } catch (e) {
      console.error('SessionStorage error:', e);
    }
  },

  get: (key) => {
    try {
      const item = sessionStorage.getItem(key);
      if (!item) return null;
      const data = JSON.parse(item);
      if (new Date().getTime() > data.expiry) {
        sessionStorage.removeItem(key);
        return null;
      }
      return data.value;
    } catch (e) {
      return null;
    }
  },

  remove: (key) => {
    sessionStorage.removeItem(key);
    Cookies.remove(key);
  },

  clear: () => {
    sessionStorage.clear();
  }
};

const Cookies = {
  set: (name, value, days = 30) => {
    const expires = new Date();
    expires.setTime(expires.getTime() + (days * 24 * 60 * 60 * 1000));
    document.cookie = `${name}=${encodeURIComponent(value)};expires=${expires.toUTCString()};path=/;SameSite=Lax`;
  },

  get: (name) => {
    const nameEQ = name + "=";
    const ca = document.cookie.split(';');
    for (let i = 0; i < ca.length; i++) {
      let c = ca[i];
      while (c.charAt(0) === ' ') c = c.substring(1, c.length);
      if (c.indexOf(nameEQ) === 0) {
        return decodeURIComponent(c.substring(nameEQ.length, c.length));
      }
    }
    return null;
  },

  remove: (name) => {
    document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 UTC;path=/;`;
  }
};

// ========== VALIDATION ==========

const Validators = {
  // Name validation: only letters and spaces, no numbers
  name: (value) => {
    const trimmed = value.trim();
    if (!trimmed || trimmed.length < 2) {
      return { valid: false, error: 'Name must be at least 2 characters long.' };
    }
    if (!/^[a-zA-Z\s'-]+$/.test(trimmed)) {
      return { valid: false, error: 'Name can only contain letters, spaces, hyphens, and apostrophes.' };
    }
    if (/\d/.test(trimmed)) {
      return { valid: false, error: 'Name cannot contain numbers.' };
    }
    return { valid: true, error: null };
  },

  // Email validation
  email: (value) => {
    const trimmed = value.trim();
    if (!trimmed) {
      return { valid: false, error: 'Email is required.' };
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmed)) {
      return { valid: false, error: 'Please enter a valid email address.' };
    }
    return { valid: true, error: null };
  },

  // Text validation: no numbers allowed
  text: (value, minLength = 1) => {
    const trimmed = value.trim();
    if (!trimmed || trimmed.length < minLength) {
      return { valid: false, error: `Text must be at least ${minLength} character(s) long.` };
    }
    if (/\d/.test(trimmed)) {
      return { valid: false, error: 'This field cannot contain numbers.' };
    }
    return { valid: true, error: null };
  },

  // Message validation: allows numbers but validates length
  message: (value, maxLength = 250) => {
    const trimmed = value.trim();
    if (!trimmed || trimmed.length < 5) {
      return { valid: false, error: 'Message must be at least 5 characters long.' };
    }
    if (trimmed.length > maxLength) {
      return { valid: false, error: `Message cannot exceed ${maxLength} characters.` };
    }
    return { valid: true, error: null };
  },

  // Phone validation (optional - if needed)
  phone: (value) => {
    const trimmed = value.trim();
    if (!trimmed) {
      return { valid: true, error: null }; // Optional field
    }
    const phoneRegex = /^[\d\s\-\+\(\)]+$/;
    if (!phoneRegex.test(trimmed)) {
      return { valid: false, error: 'Please enter a valid phone number.' };
    }
    return { valid: true, error: null };
  }
};

// ========== EXPOSE GLOBALLY ==========
window.SessionStorage = SessionStorage;
window.Cookies = Cookies;
window.Validators = Validators;

