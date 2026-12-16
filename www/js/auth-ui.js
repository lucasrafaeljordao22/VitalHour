// =========================================================
// FECHAR ECRÃ DE BOAS-VINDAS (GLOBAL)
// =========================================================
function fecharBoasVindas() {
    const welcomeScreen = document.getElementById('vh-welcome-screen');
    if (welcomeScreen) {
        welcomeScreen.classList.add('hide');
        welcomeScreen.style.display = 'none';
        welcomeScreen.setAttribute('aria-hidden', 'true');
    }
    if (typeof switchTab === 'function') {
        switchTab('login');
    }
}

// =========================================================
// ALTERNAR ENTRE ENTRAR E CRIAR CONTA
// =========================================================
function switchTab(tab) {
    const tabLogin = document.getElementById('tab-login');
    const tabRegister = document.getElementById('tab-register');
    const formLogin = document.getElementById('form-login');
    const formRegister = document.getElementById('form-register');

    if (tab === 'login') {
        if (tabLogin) tabLogin.classList.add('active');
        if (tabRegister) tabRegister.classList.remove('active');
        if (formLogin) formLogin.classList.add('active');
        if (formRegister) formRegister.classList.remove('active');
    } else {
        if (tabRegister) tabRegister.classList.add('active');
        if (tabLogin) tabLogin.classList.remove('active');
        if (formRegister) formRegister.classList.add('active');
        if (formLogin) formLogin.classList.remove('active');
    }
}

// =========================================================
// MOSTRAR OU OCULTAR A PALAVRA-PASSE
// =========================================================
function togglePassword(inputId, btn) {
    const input = document.getElementById(inputId);
    const icon = btn ? btn.querySelector('i') : null;

    if (!input) return;

    if (input.type === 'password') {
        input.type = 'text';
        if (icon) {
            icon.classList.remove('fa-eye-slash');
            icon.classList.add('fa-eye');
        }
    } else {
        input.type = 'password';
        if (icon) {
            icon.classList.remove('fa-eye');
            icon.classList.add('fa-eye-slash');
        }
    }
}

// =========================================================
// INICIALIZAÇÃO DA UI, PARÂMETRO ?entrar=1 E "LEMBRAR DE MIM"
// =========================================================
document.addEventListener('DOMContentLoaded', () => {
    const STORAGE_KEY = 'vitalhour_remember_login';

    const params = new URLSearchParams(window.location.search);
    if (params.get('entrar') === '1') {
        fecharBoasVindas();
    }

    const btnWelcomeLogin = document.getElementById('btn-welcome-login');
    if (btnWelcomeLogin) {
        btnWelcomeLogin.addEventListener('click', (e) => {
            e.preventDefault();
            fecharBoasVindas();
        });
    }

    const formLogin = document.getElementById('form-login');
    const inputEmail = document.getElementById('login-email');
    const inputPassword = document.getElementById('login-password');
    const checkboxRemember = document.getElementById('remember-me');

    try {
        const savedRaw = localStorage.getItem(STORAGE_KEY);
        if (savedRaw) {
            const savedData = JSON.parse(savedRaw);
            if (savedData && savedData.remember) {
                if (inputEmail && savedData.email) inputEmail.value = savedData.email;
                if (inputPassword && savedData.password) inputPassword.value = savedData.password;
                if (checkboxRemember) checkboxRemember.checked = true;
            }
        }
    } catch (err) {
        console.error('Erro ao ler dados guardados do "Lembrar de mim":', err);
    }

    if (formLogin) {
        formLogin.addEventListener('submit', () => {
            const isChecked = checkboxRemember ? checkboxRemember.checked : false;
            const emailVal = inputEmail ? inputEmail.value.trim() : '';
            const passwordVal = inputPassword ? inputPassword.value : '';

            try {
                if (isChecked) {
                    localStorage.setItem(
                        STORAGE_KEY,
                        JSON.stringify({
                            remember: true,
                            email: emailVal,
                            password: passwordVal
                        })
                    );
                } else {
                    localStorage.removeItem(STORAGE_KEY);
                }
            } catch (err) {
                console.error('Erro ao guardar dados do "Lembrar de mim":', err);
            }
        });
    }

    if (checkboxRemember) {
        checkboxRemember.addEventListener('change', () => {
            if (!checkboxRemember.checked) {
                try {
                    localStorage.removeItem(STORAGE_KEY);
                } catch (err) {
                    console.error('Erro ao limpar dados guardados:', err);
                }
            }
        });
    }
});