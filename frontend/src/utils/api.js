import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

let sessionId = null;

export const initSession = async () => {
    try {
        const response = await axios.post(`${API}/session/start`, {
            platform: 'web',
            user_agent: navigator.userAgent
        });
        sessionId = response.data.id;
        console.log("Session initialized:", sessionId);
    } catch (e) {
        console.error("Failed to init session:", e);
    }
};

export const logEvent = async (type, name, data = {}) => {
    if (!sessionId) return;
    try {
        await axios.post(`${API}/analytics/event`, {
            session_id: sessionId,
            type,
            name,
            data
        });
    } catch (e) {
        // Silently fail for analytics
        // console.error("Failed to log event:", e);
    }
};

export const getSettings = async () => {
    try {
        const response = await axios.get(`${API}/settings`);
        return response.data;
    } catch (e) {
        console.error("Failed to fetch settings:", e);
        return { rotation_sensitivity: 1.0, zoom_sensitivity: 1.0, spin_threshold: 0.3 };
    }
};
