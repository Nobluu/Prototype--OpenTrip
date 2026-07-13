/**
 * Auth Module - with Role-Based Login & API Integration
 */
var Auth = {
    togglePassword: function() {
        var pwInput = document.getElementById('loginPw');
        var icon = document.getElementById('pwIcon');
        if (pwInput.type === 'password') {
            pwInput.type = 'text';
            icon.className = 'ti ti-eye-off';
        } else {
            pwInput.type = 'password';
            icon.className = 'ti ti-eye';
        }
    },

    login: function(email, password) {
        return new Promise(function(resolve, reject) {
            var err = document.getElementById('loginErr');
            var btn = document.getElementById('loginBtn');
            var btnText = document.getElementById('loginBtnText');

            // Check if max attempts reached
            if (api.getLoginAttempts() >= Config.MAX_LOGIN_ATTEMPTS) {
                err.textContent = 'Terlalu banyak percobaan. Coba lagi dalam 5 menit.';
                err.classList.add('show');
                reject(new Error('Too many attempts'));
                return;
            }

            btn.disabled = true;
            btnText.innerHTML = '<i class="ti ti-loader"></i> Memuat...';

            api.login(email, password).then(function(response) {
                err.classList.remove('show');
                Toast.show('Login berhasil! Selamat datang, ' + response.user.name, 'success');
                window.location.href = 'dashboard.html';
                resolve(response.user);
            }).catch(function(error) {
                var attempts = api.incrementLoginAttempts();
                var remaining = Config.MAX_LOGIN_ATTEMPTS - attempts;

                if (remaining > 0) {
                    err.textContent = 'Email atau password salah. Sisa ' + remaining + ' percobaan.';
                } else {
                    err.textContent = 'Terlalu banyak percobaan. Coba lagi dalam 5 menit.';
                }
                err.classList.add('show');
                btn.disabled = false;
                btnText.innerHTML = '<i class="ti ti-login"></i> Masuk';
                reject(error);
            });
        });
    },

    logout: function() {
        if (confirm('Yakin ingin logout?')) {
            api.logout();
            localStorage.removeItem(Config.STORAGE_KEYS.LOGIN_ATTEMPTS);
            localStorage.removeItem(Config.STORAGE_KEYS.ROLE);
            window.location.href = 'index.html';
        }
    },

    checkLogin: function() {
        if (api.isLoggedIn()) {
            window.location.href = 'dashboard.html';
        }
    },

    requireAuth: function() {
        if (!api.isLoggedIn()) {
            window.location.href = 'index.html';
            return false;
        }
        return true;
    },

    getRole: function() {
        var user = api.getUser();
        return user ? user.role : 'manager';
    },

    getUser: function() {
        return api.getUser();
    },

    isManager: function() {
        return this.getRole() === 'manager';
    },

    isAdmin: function() {
        return this.getRole() === 'admin';
    },

    switchRole: function(role) {
        var emailInput = document.getElementById('loginEmail');
        if (emailInput) {
            if (role === 'admin') {
                emailInput.value = 'admin@opentrip.id';
                emailInput.placeholder = 'admin@opentrip.id';
            } else {
                emailInput.value = 'manager@opentrip.id';
                emailInput.placeholder = 'manager@opentrip.id';
            }
        }
    }
};
