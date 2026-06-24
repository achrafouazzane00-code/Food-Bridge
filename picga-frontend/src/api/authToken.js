export const getAuthToken = () => sessionStorage.getItem("token") || localStorage.getItem("token");

export const setAuthToken = (token) => {
  if (!token) return;
  sessionStorage.setItem("token", token);
  localStorage.setItem("token", token);
};

export const clearAuthToken = () => {
  sessionStorage.removeItem("token");
  localStorage.removeItem("token");
};

export const decodeJwtPayload = (token = getAuthToken()) => {
  if (!token) return null;
  try {
    const payload = token.split(".")[1];
    const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized.padEnd(normalized.length + ((4 - normalized.length % 4) % 4), "=");
    return JSON.parse(atob(padded));
  } catch {
    return null;
  }
};
