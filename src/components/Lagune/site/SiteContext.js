import { createContext, useContext } from 'react';

// Shared by every page: admin content, current language and interface copy.
export const SiteContext = createContext(null);

export function useSite() {
    return useContext(SiteContext);
}
