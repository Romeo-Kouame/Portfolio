import { useEffect, useState } from 'react';

import { withTransition } from '../components/Lagune/site/transition';

// Loads a content section from the admin-editable API, falling back to the
// bundled default (from src/data) if the API is unreachable or the section
// hasn't been customized yet — the public site never breaks if the backend
// is down or not configured.
export function useSectionData(section, fallback) {
    const [data, setData] = useState(fallback);

    useEffect(() => {
        let cancelled = false;

        fetch(`/api/content/${section}`)
            .then((res) => (res.ok ? res.json() : null))
            .then((json) => {
                if (!cancelled && json && json.data !== null && json.data !== undefined) {
                    // Only a real change is shown, as a short crossfade rather than a jump.
                    if (JSON.stringify(json.data) === JSON.stringify(fallback)) return;
                    withTransition('fade', () => setData(json.data));
                }
            })
            .catch(() => {
                // Offline / API not configured yet — keep the fallback.
            });

        return () => {
            cancelled = true;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [section]);

    return data;
}
