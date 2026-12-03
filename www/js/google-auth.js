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

firebase.auth().setPersistence(firebase.auth.Auth.Persistence.LOCAL);

const auth = firebase.auth();
const googleProvider = new firebase.auth.GoogleAuthProvider();

document.addEventListener("DOMContentLoaded", () => {
    // 1. LOGIN COM E-MAIL E SENHA
    const formLogin = document.getElementById("form-login");
    if (formLogin) {
        formLogin.addEventListener("submit", (e) => {
            e.preventDefault();
            const email = document.getElementById("login-email").value.trim();
            const password = document.getElementById("login-password").value;

            auth.signInWithEmailAndPassword(email, password)
                .then(() => {
                    window.location.href = "home.html";
                })
                .catch((error) => {
                    alert("Erro ao entrar: " + error.message);
                });
        });
    }

    // 2. LOGIN COM GOOGLE PARA CORDOVA / ANDROID
    const btnGoogle = document.getElementById("btn-google-login");
    if (btnGoogle) {
        btnGoogle.addEventListener("click", (e) => {
            e.preventDefault();

            // Verifica se estamos num dispositivo móvel/Cordova
            if (window.cordova) {
                // Utiliza signInWithRedirect combinada com o fluxo mobile do Firebase para WebView
                auth.signInWithRedirect(googleProvider).catch((error) => {
                    alert("Erro no redirecionamento Google: " + error.message);
                });
            } else {
                // Para testes no navegador do PC
                auth.signInWithPopup(googleProvider)
                    .then(() => {
                        window.location.href = "home.html";
                    })
                    .catch((error) => {
                        alert("Erro ao entrar com Google: " + error.message);
                    });
            }
        });
    }

    // Trata o retorno do redirecionamento do Google no Android/WebView
    auth.getRedirectResult()
        .then((result) => {
            if (result.user) {
                window.location.href = "home.html";
            }
        })
        .catch((error) => {
            console.error("Erro no getRedirectResult:", error);
        });
});