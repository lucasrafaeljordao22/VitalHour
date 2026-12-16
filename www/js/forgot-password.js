// =========================================================
// RECUPERAÇÃO DE PALAVRA-PASSE POR E-MAIL (FIREBASE)
// =========================================================
document.addEventListener("DOMContentLoaded", () => {
    const modal = document.getElementById("forgot-modal");
    const btnOpen = document.getElementById("btn-open-forgot");
    const btnClose = document.getElementById("btn-close-forgot");
    const btnBackLogin = document.getElementById("btn-back-login");

    const formForgot = document.getElementById("form-forgot");
    const successBox = document.getElementById("forgot-success-box");
    const inputForgotEmail = document.getElementById("forgot-email");
    const inputLoginEmail = document.getElementById("login-email");
    const feedback = document.getElementById("forgot-feedback");
    const btnSendReset = document.getElementById("btn-send-reset");
    const sentEmailText = document.getElementById("sent-email-text");

    if (!modal || !btnOpen) return;

    function abrirModal() {
        if (inputLoginEmail && inputLoginEmail.value.trim() !== "") {
            inputForgotEmail.value = inputLoginEmail.value.trim();
        } else if (inputForgotEmail) {
            inputForgotEmail.value = "";
        }

        if (feedback) feedback.textContent = "";
        if (formForgot) formForgot.style.display = "block";
        if (successBox) successBox.style.display = "none";

        modal.classList.add("open");
        modal.setAttribute("aria-hidden", "false");

        if (inputForgotEmail) {
            setTimeout(() => inputForgotEmail.focus(), 150);
        }
    }

    function fecharModal() {
        modal.classList.remove("open");
        modal.setAttribute("aria-hidden", "true");
    }

    btnOpen.addEventListener("click", (e) => {
        e.preventDefault();
        abrirModal();
    });

    if (btnClose) {
        btnClose.addEventListener("click", fecharModal);
    }

    if (btnBackLogin) {
        btnBackLogin.addEventListener("click", fecharModal);
    }

    modal.addEventListener("click", (e) => {
        if (e.target === modal) {
            fecharModal();
        }
    });

    if (formForgot) {
        formForgot.addEventListener("submit", async (e) => {
            e.preventDefault();
            if (feedback) feedback.textContent = "";

            const email = inputForgotEmail ? inputForgotEmail.value.trim() : "";
            if (!email) {
                if (feedback) feedback.textContent = "Por favor, introduza o seu e-mail.";
                return;
            }

            if (typeof firebase === "undefined" || !firebase.auth) {
                if (feedback) feedback.textContent = "Erro: o Firebase Authentication não está inicializado.";
                return;
            }

            const originalBtnHTML = btnSendReset ? btnSendReset.innerHTML : "";
            if (btnSendReset) {
                btnSendReset.disabled = true;
                btnSendReset.innerHTML = '<span>A enviar...</span> <i class="fa-solid fa-spinner fa-spin"></i>';
            }

            try {
                firebase.auth().languageCode = "pt";
                await firebase.auth().sendPasswordResetEmail(email);

                if (sentEmailText) sentEmailText.textContent = email;
                formForgot.style.display = "none";
                if (successBox) successBox.style.display = "block";
            } catch (error) {
                console.error("Erro ao enviar e-mail de recuperação:", error);

                let mensagemErro = "Não foi possível enviar o e-mail. Tente novamente.";
                switch (error.code) {
                    case "auth/invalid-email":
                        mensagemErro = "O formato do e-mail é inválido.";
                        break;
                    case "auth/user-not-found":
                        mensagemErro = "Não existe nenhuma conta registada com este e-mail.";
                        break;
                    case "auth/too-many-requests":
                        mensagemErro = "Demasiadas tentativas. Tente novamente dentro de alguns minutos.";
                        break;
                    case "auth/network-request-failed":
                        mensagemErro = "Sem ligação à internet. Verifique a sua rede.";
                        break;
                }

                if (feedback) feedback.textContent = mensagemErro;
            } finally {
                if (btnSendReset) {
                    btnSendReset.disabled = false;
                    btnSendReset.innerHTML = originalBtnHTML;
                }
            }
        });
    }
});