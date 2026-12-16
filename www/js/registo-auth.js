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

    if (!firebase.apps.length) {
        firebase.initializeApp(firebaseConfig);
    }

    const auth = firebase.auth();

    function irParaHome() {
        window.location.href = 'home.html';
    }

    function inicializarRegisto() {
        const formRegister = document.getElementById("form-register");
        if (formRegister) {
            formRegister.addEventListener("submit", (e) => {
                e.preventDefault();

                const nome = document.getElementById("reg-name").value.trim();
                const email = document.getElementById("reg-email").value.trim();
                const password = document.getElementById("reg-password").value;

                if (nome) {
                localStorage.setItem("vitalhour_username", nome.split(" ")[0]);
                localStorage.setItem("vitalhour_user_name", nome);
                }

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
                        irParaHome();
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

        const btnGoogleReg = document.getElementById("btn-google-reg");
        if (btnGoogleReg) {
            btnGoogleReg.addEventListener("click", (e) => {
                e.preventDefault();

                if (typeof window.vitalHourGoogleLogin !== "function") {
                    alert("O módulo de autenticação Google não foi carregado.");
                    return;
                }

                window.vitalHourGoogleLogin()
                    .then((result) => {
                        if (result && result.user) {
                            irParaHome();
                        }
                    })
                    .catch((error) => {
                        console.error("Erro no Google:", error);
                        alert("Erro com o Google: " + error.message);
                    });
            });
        }
    }

    if (window.cordova) {
        document.addEventListener("deviceready", inicializarRegisto, false);
    } else {
        document.addEventListener("DOMContentLoaded", inicializarRegisto);
    }
})();