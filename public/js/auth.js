/**
 * Auth Module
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

        btn.disabled = true;
        btnText.innerHTML = '<i class="ti ti-loader"></i> Memuat...';

        try {
            await api.login(email, password);
            err.classList.remove('show');
            window.location.href = 'dashboard.html';
        } catch (error) {
            err.classList.add('show');
            btn.disabled = false;
            btnText.innerHTML = '<i class="ti ti-login"></i> Masuk';
        }
    },

    logout() {
        if (confirm('Yakin ingin logout?')) {
            api.logout();
            window.location.href = 'index.html';
        }
    },

    checkLogin() {
        if (api.isLoggedIn()) {
            window.location.href = 'dashboard.html';
        }
    }
};
