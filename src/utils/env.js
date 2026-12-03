// Local development stays isolated unless Real API Mode is explicitly selected.
export const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false'
