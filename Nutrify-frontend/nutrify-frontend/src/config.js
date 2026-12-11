// Central place for everything that may change between machines / environments.
export const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
export const SUPPORT_EMAIL = import.meta.env.VITE_SUPPORT_EMAIL || 'support@nutrify.app';
export const ALLOW_ADMIN_SIGNUP = import.meta.env.VITE_ALLOW_ADMIN_SIGNUP !== 'false';

// Your trackRouter registers this route as "//addfoodTrack" (two slashes), so the
// full URL really does contain a double slash. If you fix the typo in the backend
// (see README), change this to '/api/tracks/addfoodTrack'.
export const ADD_TRACK_PATH = '/api/tracks//addfoodTrack';

export const DEFAULT_GOAL_KCAL = 2000;
export const CATEGORIES = ['Fruits', 'Indian Dishes', 'Grains'];
export const FOOD_TYPES = ['Vegetarian', 'Non-Vegetarian'];
