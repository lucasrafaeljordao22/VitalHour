// Configuração real do vosso projeto VitalHour
const firebaseConfig = {
    apiKey: "AIzaSyAmRFDRbZFEKL_yg-aF-e-ReCRPPslTVRg",
    authDomain: "vitalhour---base-de-dados.firebaseapp.com",
    projectId: "vitalhour---base-de-dados",
    storageBucket: "vitalhour---base-de-dados.firebasestorage.app",
    messagingSenderId: "687051362748",
    appId: "1:687051362748:web:283af0fa3fa38bd23c1bb9",
    measurementId: "G-LTVPJTJNTK"
};

// Inicializa o Firebase apenas se ainda não tiver sido inicializado
if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
}

const auth = firebase.auth();
const googleProvider = new firebase.auth.GoogleAuthProvider();

document.addEventListener("DOMContentLoaded", () => {
    // 1. LOGIN COM E-MAIL E SENHA (Botão "Entrar" no login.html)
    const formLogin = document.getElementById("form-login");
    if (formLogin) {
        formLogin.addEventListener("submit", (e) => {
            e.preventDefault();

            const email = document.getElementById("login-email").value.trim();
            const password = document.getElementById("login-password").value;

            auth.signInWithEmailAndPassword(email, password)
                .then((userCredential) => {
                    console.log("Login efetuado com sucesso:", userCredential.user.email);
                    window.location.href = "home.html";
                })
                .catch((error) => {
                    console.error("Erro no login:", error.code, error.message);
                    if (error.code === "auth/user-not-found" || error.code === "auth/wrong-password" || error.code === "auth/invalid-credential") {
                        alert("E-mail ou palavra-passe incorretos.");
                    } else {
                        alert("Erro ao entrar: " + error.message);
                    }
                });
        });
    }

    // 2. LOGIN COM GOOGLE (Botão "Continuar com Google" no login.html)
    const btnGoogle = document.getElementById("btn-google-login");
    if (btnGoogle) {
        btnGoogle.addEventListener("click", (e) => {
            e.preventDefault();

            auth.signInWithPopup(googleProvider)
                .then((result) => {
                    console.log("Login Google efetuado:", result.user.email);
                    window.location.href = "home.html";
                })
                .catch((error) => {
                    console.error("Erro no login Google:", error.code, error.message);

                    if (error.code === "auth/popup-blocked" || error.code === "auth/operation-not-supported-in-this-environment") {
                        auth.signInWithRedirect(googleProvider);
                    } else {
                        alert("Erro ao entrar com Google: " + error.message);
                    }
                });
        });
    }

    // Verifica se o utilizador acabou de voltar de um login Google por redirect
    auth.getRedirectResult()
        .then((result) => {
            if (result && result.user) {
                console.log("Redirect Google concluído:", result.user.email);
                window.location.href = "home.html";
            }
        })
        .catch((error) => {
            console.error("Erro no redirect Google:", error.message);
        });
});