const MESSAGES = {
  "auth/invalid-email": "Esse e-mail não é válido.",
  "auth/invalid-credential": "E-mail ou senha incorretos.",
  "auth/invalid-login-credentials": "E-mail ou senha incorretos.",
  "auth/user-not-found": "E-mail ou senha incorretos.",
  "auth/wrong-password": "E-mail ou senha incorretos.",
  "auth/user-disabled": "Esta conta está desativada.",
  "auth/too-many-requests": "Muitas tentativas. Espere um pouco e tente de novo.",
  "auth/network-request-failed": "Sem conexão com o Firebase. Confira a internet.",
  "auth/operation-not-allowed":
    "O login por e-mail ainda não está ativo. No Firebase, abra Authentication → Sign-in method e ative E-mail/senha.",
};

export function loginErrorMessage(error) {
  return MESSAGES[error?.code] || "Não foi possível entrar. Tente de novo.";
}
