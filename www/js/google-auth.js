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

function obterMetodoGoogleNativo() {
    // Tenta os caminhos mais comuns expostos por plugins nativos Firebase/Google no Cordova
    if (window.cordova && cordova.plugins) {
        if (cordova.plugins.firebase && cordova.plugins.firebase.auth && typeof cordova.plugins.firebase.auth.signInWithGoogle === "function") {
            return () => cordova.plugins.firebase.auth.signInWithGoogle();
        }
        if (cordova.plugins.firebase && cordova.plugins.firebase.authentication && typeof cordova.plugins.firebase.authentication.signInWithGoogle === "function") {
            return () => cordova.plugins.firebase.authentication.signInWithGoogle();
        }
    }
    return null;
}

function iniciarAutenticacao() {
    console.log("VitalHour Auth -> cordova:", !!window.cordova);
    console.log("VitalHour Auth -> cordova.plugins:", window.cordova ? Object.keys(cordova.plugins || {}) : []);
    if (window.cordova && cordova.plugins && cordova.plugins.firebase) {
        console.log("VitalHour Auth -> cordova.plugins.firebase:", Object.keys(cordova.plugins.firebase));
    }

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

    // 2. LOGIN NATIVO COM GOOGLE
    const btnGoogle = document.getElementById("btn-google-login");
    if (btnGoogle) {
        btnGoogle.addEventListener("click", (e) => {
            e.preventDefault();

            const loginGoogleFn = obterMetodoGoogleNativo();
            if (loginGoogleFn) {
                loginGoogleFn()
                    .then(() => {
                        window.location.href = "home.html";
                    })
                    .catch((error) => {
                        alert("Erro no Google Nativo: " + JSON.stringify(error));
                    });
            } else {
                const pluginsDisponiveis = (window.cordova && window.cordova.plugins)
                    ? Object.keys(window.cordova.plugins).join(", ")
                    : "nenhum (window.cordova indefinido)";
                alert(
                    "Plugin nativo não detetado neste caminho.\n" +
                    "cordova.js carregado: " + (!!window.cordova) + "\n" +
                    "Plugins: " + pluginsDisponiveis
                );
            }
        });
    }
}

if (window.cordova) {
    document.addEventListener("deviceready", iniciarAutenticacao, false);
} else {
    document.addEventListener("DOMContentLoaded", iniciarAutenticacao);
}