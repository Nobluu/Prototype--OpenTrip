/**
 * App Configuration
 */
const Config = {
    APP_NAME: 'OpenTrip MIS',
    APP_VERSION: '1.0.0',
    // Use window.location for API base URL
    API_BASE_URL: (window.location.port === '3000')
        ? 'http://localhost:3000/api'
        : '/api',
    STORAGE_KEYS: {
        TOKEN: 'opentrip_token',
        USER: 'opentrip_user',
        TRIPS: 'opentrip_trips',
        NOTIFS: 'opentrip_notifs',
        NEXT_ID: 'opentrip_nextid',
        LOGIN_ATTEMPTS: 'opentrip_login_attempts'
    },
    TOAST_DURATION: 3500,
    MAX_LOGIN_ATTEMPTS: 3
};
