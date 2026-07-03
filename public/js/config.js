/**
 * App Configuration
 */
const Config = {
    APP_NAME: 'OpenTrip MIS',
    APP_VERSION: '1.0.0',
    // Use relative URL for Vercel deployment
    API_BASE_URL: '/api',
    // For local development, uncomment below:
    // API_BASE_URL: 'http://localhost:3000/api',
    STORAGE_KEYS: {
        TOKEN: 'opentrip_token',
        USER: 'opentrip_user',
        TRIPS: 'opentrip_trips',
        NOTIFS: 'opentrip_notifs',
        NEXT_ID: 'opentrip_nextid'
    },
    TOAST_DURATION: 3500
};
