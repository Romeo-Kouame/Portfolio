async function parseJsonSafe(res) {
    try {
        return await res.json();
    } catch (err) {
        return null;
    }
}

export async function checkAuth() {
    const res = await fetch('/api/auth/me');
    const json = await parseJsonSafe(res);
    return Boolean(json && json.authenticated);
}

export async function login(password) {
    const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
    });
    const json = await parseJsonSafe(res);
    if (!res.ok) {
        throw new Error((json && json.error) || 'Échec de connexion.');
    }
    return true;
}

export async function changePassword(currentPassword, newPassword) {
    const res = await fetch('/api/auth/password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword }),
    });
    const json = await parseJsonSafe(res);
    if (!res.ok) {
        throw new Error((json && json.error) || 'Échec du changement de mot de passe.');
    }
    return true;
}

export async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' });
}

export async function fetchAllContent() {
    const res = await fetch('/api/content');
    const json = await parseJsonSafe(res);
    if (!res.ok) {
        throw new Error((json && json.error) || 'Impossible de charger le contenu.');
    }
    return json.data;
}

export async function saveSection(section, data) {
    const res = await fetch(`/api/content/${section}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data }),
    });
    const json = await parseJsonSafe(res);
    if (!res.ok) {
        throw new Error((json && json.error) || 'Échec de la sauvegarde.');
    }
    return true;
}

export async function fetchVisitCount() {
    const res = await fetch('/api/visit');
    const json = await parseJsonSafe(res);
    if (!res.ok) return null;
    return json.visitCount;
}

export async function uploadFile(file) {
    const res = await fetch('/api/upload', {
        method: 'POST',
        headers: {
            'x-filename': encodeURIComponent(file.name),
            'Content-Type': file.type || 'application/octet-stream',
        },
        body: file,
    });
    const json = await parseJsonSafe(res);
    if (!res.ok) {
        throw new Error((json && json.error) || "Échec de l'upload.");
    }
    return json.url;
}
