// Deprecated mock storage removed in favor of MongoDB + Express REST API.
// This file is retained intentionally as a safe stub so legacy imports do not re-seed mock credentials.
export const getLocalStorage = () => ({ employees: [], admin: [] });
export const setLocalStorage = () => {};
