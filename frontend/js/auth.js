/**
 * Auth Module - with Role-Based Login
 */
const Auth = {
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
            var role = document.getElementById('loginRole').value;

            // Check if max attempts reached
            if (api.getLoginAttempts() >= Config.MAX_LOGIN_ATTEMPTS) {
                err.textContent = 'Terlalu banyak percobaan. Coba lagi dalam 5 menit.';
                err.classList.add('show');
                reject(new Error('Too many attempts'));
                return;
            }

            btn.disabled = true;
            btnText.innerHTML = '<i class="ti ti-loader"></i> Memuat...';

            // Simple validation for demo
            var validUsers = {
                'manager@opentrip.id': { password: 'kelompok5', role: 'manager', name: 'Manager Utama' },
                'admin@opentrip.id': { password: 'kelompok5', role: 'admin', name: 'Admin Operasional' }
            };

            setTimeout(function() {
                if (validUsers[email] && validUsers[email].password === password) {
                    var userRole = validUsers[email].role;

                    // Check if selected role matches user's role
                    if (role !== userRole) {
                        err.textContent = 'Role tidak sesuai dengan akun Anda.';
                        err.classList.add('show');
                        btn.disabled = false;
                        btnText.innerHTML = '<i class="ti ti-login"></i> Masuk';
                        reject(new Error('Role mismatch'));
                        return;
                    }

                    // Success
                    var token = 'demo_token_' + Date.now();
                    var user = { email: email, name: validUsers[email].name, role: userRole };

                    localStorage.setItem(Config.STORAGE_KEYS.TOKEN, token);
                    localStorage.setItem(Config.STORAGE_KEYS.USER, JSON.stringify(user));
                    localStorage.setItem(Config.STORAGE_KEYS.ROLE, userRole);
                    localStorage.removeItem(Config.STORAGE_KEYS.LOGIN_ATTEMPTS);

                    err.classList.remove('show');
                    Toast.show('Login berhasil!', 'success');

                    window.location.href = 'http://localhost:3000/dashboard';
                    resolve(user);
                } else {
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
                    reject(new Error('Login failed'));
                }
            }, 500); // Simulate network delay
        });
    },

    logout: function() {
        if (confirm('Yakin ingin logout?')) {
            api.logout();
            localStorage.removeItem(Config.STORAGE_KEYS.LOGIN_ATTEMPTS);
            localStorage.removeItem(Config.STORAGE_KEYS.ROLE);
            window.location.href = 'http://localhost:3000/';
        }
    },

    checkLogin: function() {
        if (api.isLoggedIn()) {
            window.location.href = 'http://localhost:3000/dashboard';
        }
    },

    getRole: function() {
        return localStorage.getItem(Config.STORAGE_KEYS.ROLE) || 'manager';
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
