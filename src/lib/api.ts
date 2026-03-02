// API base URL — Vite proxy forwards /api/* → http://localhost:8000
const API_BASE = "";

export const api = {
    // Upload a document file — returns { id, status, progress }
    uploadDocument: async (file: File) => {
        const form = new FormData();
        form.append("file", file);
        const res = await fetch(`${API_BASE}/api/documents/upload`, {
            method: "POST",
            body: form,
        });
        if (!res.ok) {
            const err = await res.json().catch(() => ({}));
            throw new Error(err.detail || "Upload failed");
        }
        return res.json();
    },

    // Poll processing status
    getStatus: async (documentId: string) => {
        const res = await fetch(`${API_BASE}/api/documents/${documentId}/status`);
        if (!res.ok) throw new Error("Status fetch failed");
        return res.json();
    },

    // Get full document with sections
    getDocument: async (documentId: string) => {
        const res = await fetch(`${API_BASE}/api/documents/${documentId}`);
        if (!res.ok) throw new Error("Document fetch failed");
        return res.json();
    },

    // Get karaoke sync markers
    getSyncMarkers: async (documentId: string) => {
        const res = await fetch(`${API_BASE}/api/audio/${documentId}/sync`);
        if (!res.ok) throw new Error("Sync fetch failed");
        return res.json();
    },

    // Audio stream URL (used as <audio src>)
    getAudioUrl: (documentId: string) =>
        `${API_BASE}/api/audio/${documentId}/stream`,

    // Simplify a text section
    simplifyText: async (text: string, sectionType = "legal") => {
        const res = await fetch(`${API_BASE}/api/simplify`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ text, section_type: sectionType }),
        });
        if (!res.ok) throw new Error("Simplify failed");
        return res.json();
    },

    // Bookmarks
    createBookmark: async (documentId: string, label: string, timestampMs: number, sectionId?: string) => {
        const res = await fetch(`${API_BASE}/api/bookmarks/`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                document_id: documentId,
                section_id: sectionId,
                label,
                timestamp_ms: timestampMs,
            }),
        });
        if (!res.ok) throw new Error("Bookmark create failed");
        return res.json();
    },

    getBookmarks: async (documentId: string) => {
        const res = await fetch(`${API_BASE}/api/bookmarks/${documentId}`);
        if (!res.ok) throw new Error("Bookmarks fetch failed");
        return res.json();
    },

    deleteBookmark: async (bookmarkId: string) => {
        const res = await fetch(`${API_BASE}/api/bookmarks/${bookmarkId}`, {
            method: "DELETE",
        });
        if (!res.ok) throw new Error("Bookmark delete failed");
        return res.json();
    },

    // List recent documents
    listDocuments: async () => {
        const res = await fetch(`${API_BASE}/api/documents/`);
        if (!res.ok) throw new Error("List failed");
        return res.json();
    },
};
