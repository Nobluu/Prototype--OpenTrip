/**
 * Auth Module - with Login Attempts Tracking
 */
const Auth = {
    togglePassword() {
        const pwInput = document.getElementById('loginPw');
        const icon = document.getElementById('pwIcon');
        if (pwInput.type === 'password') {
            pwInput.type = 'text';
            icon.className = 'ti ti-eye-off';
        } else {
            pwInput.type = 'password';
            icon.className = 'ti ti-eye';
        }
    },

    async login(email, password) {
        const err = document.getElementById('loginErr');
        const btn = document.getElementById('loginBtn');
        const btnText = document.getElementById('loginBtnText');

        // Check if max attempts reached
        if (api.getLoginAttempts() >= Config.MAX_LOGIN_ATTEMPTS) {
            err.textContent = `Terlalu banyak percobaan. Coba lagi dalam 5 menit.`;
            err.classList.add('show');
            return;
        }

        btn.disabled = true;
        btnText.innerHTML = '<i class="ti ti-loader"></i> Memuat...';

        try {
            console.log('Attempting login...');
            const response = await api.login(email, password);
            console.log('Login response:', response);

            if (response.success && response.token) {
                err.classList.remove('show');
                Toast.show('Login berhasil!', 'success');

                // Redirect to dashboard
                window.location.href = 'http://localhost:3000/dashboard';
            } else {
                throw new Error('Login gagal - no token');
            }
        } catch (error) {
            console.error('Login error:', error);
            const attempts = api.incrementLoginAttempts();
            const remaining = Config.MAX_LOGIN_ATTEMPTS - attempts;

            if (remaining > 0) {
                err.textContent = `${error.message}. Sisa ${remaining} percobaan.`;
            } else {
                err.textContent = `Terlalu banyak percobaan. Coba lagi dalam 5 menit.`;
            }
            err.classList.add('show');
            btn.disabled = false;
            btnText.innerHTML = '<i class="ti ti-login"></i> Masuk';
        }
    },

    logout() {
        if (confirm('Yakin ingin logout?')) {
            api.logout();
            localStorage.removeItem(Config.STORAGE_KEYS.LOGIN_ATTEMPTS);
            window.location.href = 'http://localhost:3000/';
        }
    },

    checkLogin() {
        if (api.isLoggedIn()) {
            window.location.href = 'http://localhost:3000/dashboard';
        }
    }
};
