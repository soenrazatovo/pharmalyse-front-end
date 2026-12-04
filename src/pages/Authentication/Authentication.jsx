import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
    Box,
    Button,
    Card,
    CardContent,
    TextField,
    Typography,
    Stack,
} from "@mui/material";

import Password from "../../components/Password/Password";
import { useAuth } from "../../context/AuthContext";

import "./Authentication.css";

const regexPassword = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*\W)[^\s]{12,}$/;
const regexEmail = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

function htmlspecialchars(str) {
    const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' };
    return str.replace(/[&<>"']/g, c => map[c]);
}

function Authentication() {
    const [formValues, setFormValues] = useState({});
    const [modal, setModal] = useState({ message: "", status: ""});

    const { login, signup, logout, user, authFetch } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const typeByPath = {
        "/login": "login",
        "/signup": "signup",
        "/forgot-password": "forgot",
    };

    const type = typeByPath[location.pathname] ?? "login";

    const handleLogin = async (payload) => {
        try {
            const data = await login(payload);
            setModal({ message: data.message, status: "success" });
            navigate(location.state?.from?.pathname || "/", { replace: true });
        } catch (error) {
            console.error(error?.message);
            setModal({ message: error?.message, status: "error" });
        }
    };

    const handleSignup = async (payload) => {
        try {
            const data = await signup(payload);
            setModal({ message: data.message, status: "success" });
            navigate("/login", { replace: true });
        } catch (error) {
            console.error(error?.message);
            setModal({ message: error?.message, status: "error" });
        }
    };

    const handleLogout = async () => {
        try {
            const data = await logout();
            setModal({ message: data.message, status: "success" });
            navigate("/login", { replace: true });
        } catch (error) {
            console.error(error?.message)
            setModal({ message: error?.message, status: "error" });
        }
    };

    // const handleProtectedRequest = async () => {
    //     try {
    //         const response = await authFetch("/protected", {
    //             method: "GET",
    //             headers: {
    //                 "Accept": "application/json",
    //                 "Content-Type": "application/json",
    //             }
    //         });
    //         const data = await response.json();

    //         if (!response.ok) {
    //             throw new Error(data?.message);
    //         }

    //         console.info(data);
    //     } catch (error) {
    //         console.error(error?.message)
    //         setModal({ message: error?.message, status: "error" });
    //     }
    // };

    const toggleType = () => {
        navigate(type === "login" ? "/signup" : "/login");
    };

    const isEmailValid = formValues?.email?.content && regexEmail.test(formValues.email.content);
    const isPasswordValid = formValues?.password?.content && regexPassword.test(formValues.password.content);
    const isPasswordConfirmValid = formValues?.passwordConfirm?.content && formValues.passwordConfirm.content === formValues.password.content;

    const isFormValid =
        type === "signup"
            ? isEmailValid && isPasswordValid && isPasswordConfirmValid
            : isEmailValid;

    const handleSubmit = () => {
        if (!isFormValid) return;

        let requiredFields = [];

        switch (type) {
            case "login":
                requiredFields = ["email", "password"]
                break;
            case "signup":
                requiredFields = ["firstname", "surname", "email", "password", "passwordConfirm"]
                break;
            case "forgot":
                requiredFields = []
                break;
        }

        let error = false;

        requiredFields.forEach((field) => {
            if (!formValues?.[field]?.content || formValues?.[field]?.content === "") {
                setFormValues((values) => ({ ...values, [field]: { ...values[field], error: "Requis" } }));
                error = true;
            }
        });

        if (error) {
            const message = "Un ou plusieurs champs sont manquants.";
            console.error(message)
            setModal({ message, status: "error" });
            return;
        }
        switch (type) {
            case "login":
                const loginPayload = {
                    email: htmlspecialchars(formValues?.email?.content),
                    password: htmlspecialchars(formValues?.password?.content)
                }
                handleLogin(loginPayload);
                break;

            case "signup":
                const signupPayload = {
                    firstname: htmlspecialchars(formValues?.firstname?.content),
                    surname: htmlspecialchars(formValues?.surname?.content),
                    email: htmlspecialchars(formValues?.email?.content),
                    password: htmlspecialchars(formValues?.password?.content)
                }
                handleSignup(signupPayload);
                break;

            case "forgot":
                break;
        }
    }

    useEffect(() => {
        setFormValues({})
    }, [type])


    return (
        <>
        { modal?.message &&
            <p style={{color: (modal?.status == "error" ? "red" : "green")}}>{modal?.message}</p>
        }
        {user && 
            <p>{JSON.stringify(user)}</p>
        }
        
        <Button
            variant="text"
            onClick={handleLogout}
            className="auth-button"
        >
            Logout
        </Button>
        {/* <Button
            variant="text"
            onClick={handleProtectedRequest}
            className="auth-button"
        >
            Protected
        </Button> */}
        <Box className="auth-container">
            <Card className="auth-card">
                <CardContent>
                    <Typography variant="h3" className="auth-title">
                        {type === "login" ? "Connexion"
                        : type === "signup" ? "Inscription"
                        : "Mot de passe oublié"}
                    </Typography>

                    <Stack spacing={1.5}>
                        {type === "signup" && (
                            <div className="auth-row">
                                {/* formValues?.firstname */}
                                <TextField className="auth-half" label="Nom" fullWidth
                                    error={!formValues?.surname?.content && formValues?.surname?.error}
                                    value={formValues?.surname?.content || ""}
                                    onChange={(e) => setFormValues((values) => ({ ...values, surname: { ...values.surname, content: e.target.value } }))}
                                    helperText={
                                        !formValues?.surname?.content && formValues?.surname?.error || " "
                                    }
                                />
                                <TextField className="auth-half" label="Prénom" fullWidth
                                    error={!formValues?.firstname?.content && formValues?.firstname?.error}
                                    value={formValues?.firstname?.content || ""}
                                    onChange={(e) => setFormValues((values) => ({ ...values, firstname: { ...values.firstname, content: e.target.value } }))}
                                    helperText={
                                        !formValues?.firstname?.content && formValues?.firstname?.error || " "
                                    }
                                />
                            </div>
                        )}

                        {type === "forgot" && (
                            <Typography className="auth-description">
                                Entrez votre adresse email pour recevoir un lien de
                                réinitialisation de votre mot de passe.
                            </Typography>
                        )}

                        <TextField fullWidth label="Adresse email" type="email"
                            error={formValues?.email?.content && !isEmailValid}
                            value={formValues?.email?.content || ""}
                            onChange={(e) => setFormValues((values) => ({ ...values, email: { ...values.email, content: e.target.value } }))}
                            helperText={
                                formValues?.email?.content && !isEmailValid
                                    ? "Adresse e-mail invalide."
                                    : formValues?.email?.error || " "
                            }
                        />

                        {type !== "forgot" && (
                            <div className={type === "login" ? "auth-password-wrapper" : ""}>
                                <Password fullWidth label="Mot de passe"
                                    error={type == "login"
                                        ? !formValues?.password?.content && formValues?.password?.error
                                        : formValues?.password?.content && !isPasswordValid}
                                    value={formValues?.password?.content || ""}
                                    onChange={(e) => setFormValues((values) => ({ ...values, password: { ...values.password, content: e.target.value } }))}
                                    helperText={
                                        type == "login"
                                            ? !formValues?.password?.content && formValues?.password?.error || " "
                                            : formValues?.password?.content && !isPasswordValid
                                                ? "Le mot de passe doit contenir au moins 12 caractères, avec une majuscule, une minuscule, un chiffre et un symbole."
                                                : " "
                                    }
                                />

                                {type === "login" && (
                                    <div className="auth-forgot">
                                        <Button
                                                variant="text"
                                            onClick={() => navigate("/forgot-password")}
                                            className="auth-forgot-btn"
                                        >
                                            Mot de passe oublié ?
                                        </Button>
                                    </div>
                                )}
                            </div>
                        )}

                        {type === "signup" && (
                            <Password fullWidth label="Confirmation du mot de passe"
                                error={formValues?.passwordConfirm?.content && !isPasswordConfirmValid}
                                value={formValues?.passwordConfirm?.content || ""}
                                onChange={(e) => setFormValues((values) => ({ ...values, passwordConfirm: { ...values.passwordConfirm, content: e.target.value } }))}
                                helperText={
                                    formValues?.passwordConfirm?.content && !isPasswordConfirmValid
                                        ? "Les mots de passe ne correspondent pas"
                                        : " "
                                }
                            />
                        )}

                        <Button
                            variant="contained"
                            fullWidth
                            className="auth-button"
                            onClick={handleSubmit}
                            disabled={!isFormValid}
                        >
                            {type === "login"
                                ? "Se connecter"
                                : type === "signup"
                                    ? "Créer un compte"
                                    : "Envoyer le lien"}
                        </Button>

                        {type === "forgot" ? (
                            <div className="auth-switch">
                                <span>Retour à la</span>

                                <Button
                                    variant="text"
                                    onClick={() => navigate("/login")}
                                    className="auth-switch-btn"
                                >
                                    Connexion
                                </Button>
                            </div>
                        ) : (
                            <div className="auth-switch">
                                <span>
                                    {type === "login"
                                        ? "Pas encore de compte ?"
                                        : "Déjà un compte ?"}
                                </span>

                                <Button
                                    variant="text"
                                    onClick={toggleType}
                                    className="auth-switch-btn"
                                >
                                    {type === "login" ? "S'inscrire" : "Se connecter"}
                                </Button>
                            </div>
                        )}
                    </Stack>
                </CardContent>
            </Card>
        </Box>
        </>
    );
}

export default Authentication;
