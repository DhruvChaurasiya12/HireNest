const PROFILE_CACHE_KEY = "hirenest_profile";

export const getCachedProfile = () => {
  try {
    const cached = sessionStorage.getItem(PROFILE_CACHE_KEY);
    return cached ? JSON.parse(cached) : null;
  } catch {
    sessionStorage.removeItem(PROFILE_CACHE_KEY);
    return null;
  }
};

export const setCachedProfile = (profile) => {
  if (profile) {
    sessionStorage.setItem(PROFILE_CACHE_KEY, JSON.stringify(profile));
  }
};

export const updateCachedProfile = (updates) => {
  const current = getCachedProfile();

  if (current) {
    setCachedProfile({ ...current, ...updates });
  }
};

export const clearCachedProfile = () => {
  sessionStorage.removeItem(PROFILE_CACHE_KEY);
};
