// =========================================================
// SEQUÊNCIA ANIMADA DE BOAS-VINDAS - VITALHOUR
// =========================================================
function fecharBoasVindas() {
    const overlay = document.getElementById('vh-welcome-screen');
    if (overlay) {
        overlay.classList.add('hide');
        overlay.style.display = 'none';
        overlay.setAttribute('aria-hidden', 'true');
    }
    if (typeof switchTab === 'function') {
        switchTab('login');
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const overlay = document.getElementById('vh-welcome-screen');
    const introStage = document.getElementById('vh-intro-stage');
    const welcomeStage = document.getElementById('vh-welcome-stage');
    const btnLogin = document.getElementById('btn-welcome-login');

    if (!overlay) return;

    const params = new URLSearchParams(window.location.search);
    if (params.get('entrar') === '1') {
        fecharBoasVindas();
        return;
    }

    if (introStage && welcomeStage) {
        setTimeout(() => {
            introStage.classList.add('exit');
            setTimeout(() => {
                introStage.style.display = 'none';
                welcomeStage.classList.add('active');
            }, 340);
        }, 1500);
    }

    if (btnLogin) {
        btnLogin.addEventListener('click', (e) => {
            e.preventDefault();
            fecharBoasVindas();
        });
    }
});