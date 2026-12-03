const firebaseConfig = {
    apiKey: "AIzaSyAmRFDRbZFEKL_yg-aF-e-ReCRPPslTVRg",
    authDomain: "vitalhour---base-de-dados.firebaseapp.com",
    projectId: "vitalhour---base-de-dados",
    storageBucket: "vitalhour---base-de-dados.firebasestorage.app",
    messagingSenderId: "687051362748",
    appId: "1:687051362748:web:283af0fa3fa38bd23c1bb9",
    measurementId: "G-LTVPJTJNTK"
};

if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
}

const auth = firebase.auth();
const googleProvider = new firebase.auth.GoogleAuthProvider();

document.addEventListener("DOMContentLoaded", () => {
    // 1. Submeter o formulário de criar conta (E-mail e Senha)
    const formRegister = document.getElementById("form-register");
    if (formRegister) {
        formRegister.addEventListener("submit", (e) => {
            e.preventDefault();

            const nome = document.getElementById("reg-name").value.trim();
            const email = document.getElementById("reg-email").value.trim();
            const password = document.getElementById("reg-password").value;

            if (password.length < 6) {
                alert("A palavra-passe deve ter pelo menos 6 caracteres.");
                return;
            }

            auth.createUserWithEmailAndPassword(email, password)
                .then((userCredential) => {
                    const user = userCredential.user;
                    return user.updateProfile({ displayName: nome });
                })
                .then(() => {
                    console.log("Conta criada com sucesso!");
                    window.location.href = "home.html"; // Redireciona para o menu do Tiago
                })
                .catch((error) => {
                    console.error("Erro ao criar conta:", error.code, error.message);
                    if (error.code === "auth/email-already-in-use") {
                        alert("Este e-mail já está registado.");
                    } else {
                        alert("Erro ao criar conta: " + error.message);
                    }
                });
        });
    }

    // 2. Botão de Registar/Continuar com Google na página de registo
    const btnGoogleReg = document.getElementById("btn-google-reg");
    if (btnGoogleReg) {
        btnGoogleReg.addEventListener("click", (e) => {
            e.preventDefault();

            auth.signInWithPopup(googleProvider)
                .then((result) => {
                    console.log("Registo/Login Google efetuado:", result.user.email);
                    window.location.href = "home.html";
                })
                .catch((error) => {
                    console.error("Erro no Google:", error.code, error.message);
                    if (error.code === "auth/popup-blocked" || error.code === "auth/operation-not-supported-in-this-environment") {
                        auth.signInWithRedirect(googleProvider);
                    } else {
                        alert("Erro com o Google: " + error.message);
                    }
                });
        });
    }

    // Verifica redirect do Google se aplicável
    auth.getRedirectResult()
        .then((result) => {
            if (result && result.user) {
                window.location.href = "home.html";
            }
        })
        .catch((error) => {
            console.error("Erro no redirect:", error.message);
        });
});