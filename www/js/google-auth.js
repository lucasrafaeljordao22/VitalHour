(function () {
    const firebaseConfig = {
        apiKey: "AIzaSyAmRFDRbZFEKL_yg-aF-e-ReCRPPslTVRg",
        authDomain: "vitalhour---base-de-dados.firebaseapp.com",
        projectId: "vitalhour---base-de-dados",
        storageBucket: "vitalhour---base-de-dados.firebasestorage.app",
        messagingSenderId: "687051362748",
        appId: "1:687051362748:web:283af0fa3fa38bd23c1bb9",
        measurementId: "G-LTVPJTJNTK"
    };

    const WEB_CLIENT_ID = "687051362748-nn47l1o18q9clbdfujn6un2e4m2a4qfg.apps.googleusercontent.com";

    if (!firebase.apps.length) {
        firebase.initializeApp(firebaseConfig);
    }

    const auth = firebase.auth();
    auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL).catch((err) => {
        console.warn("Aviso na persistência:", err);
    });

    const googleProvider = new firebase.auth.GoogleAuthProvider();
    googleProvider.addScope("profile");
    googleProvider.addScope("email");

    function irParaHome() {
        const destinoLocal = new URL("home.html", window.location.href).href;
        window.location.replace(destinoLocal);
    }

    window.vitalHourGoogleLogin = function () {
        if (window.plugins && window.plugins.googleplus && typeof window.plugins.googleplus.login === "function") {
            return new Promise((resolve, reject) => {
                window.plugins.googleplus.login(
                    {
                        scopes: "profile email",
                        webClientId: WEB_CLIENT_ID,
                        offline: true
                    },
                    (obj) => {
                        if (obj && obj.idToken) {
                            const credential = firebase.auth.GoogleAuthProvider.credential(obj.idToken);
                            auth.signInWithCredential(credential)
                                .then(resolve)
                                .catch(reject);
                        } else {
                            reject(new Error("Não foi possível obter o idToken da conta Google."));
                        }
                    },
                    (msg) => {
                        reject(new Error(typeof msg === "string" ? msg : JSON.stringify(msg)));
                    }
                );
            });
        }

        if (!window.cordova) {
            return auth.signInWithPopup(googleProvider);
        }

        return Promise.reject(
            new Error("Plugin cordova-plugin-googleplus não disponível neste ambiente.")
        );
    };

    function inicializarEventos() {
        const formLogin = document.getElementById("form-login");
        if (formLogin) {
            formLogin.addEventListener("submit", (e) => {
                e.preventDefault();
                const email = document.getElementById("login-email").value.trim();
                const password = document.getElementById("login-password").value;

                auth.signInWithEmailAndPassword(email, password)
                    .then(() => {
                        irParaHome();
                    })
                    .catch((error) => {
                        alert("Erro ao entrar: " + error.message);
                    });
            });
        }

        const btnGoogleLogin = document.getElementById("btn-google-login");
        if (btnGoogleLogin) {
            btnGoogleLogin.addEventListener("click", (e) => {
                e.preventDefault();
                window.vitalHourGoogleLogin()
                    .then((result) => {
                        if (result && result.user) {
                            irParaHome();
                        }
                    })
                    .catch((error) => {
                        console.error("Erro ao entrar com Google:", error);
                        alert("Erro ao entrar com Google: " + error.message);
                    });
            });
        }
    }

    if (window.cordova) {
        document.addEventListener("deviceready", inicializarEventos, false);
    } else {
        document.addEventListener("DOMContentLoaded", inicializarEventos);
    }
})();