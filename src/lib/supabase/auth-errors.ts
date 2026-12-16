/** Translates common Supabase Auth error messages into clear French messages. */
export function formatAuthError(message: string): string {
  const m = message.toLowerCase();
  if (m.includes("email rate limit exceeded") || m.includes("over_email_send_rate_limit")) {
    return "Limite d'envoi d'emails atteinte sur Supabase (2/heure par défaut). Désactivez « Confirm email » dans Supabase → Authentication → Providers → Email, ou réessayez plus tard.";
  }
  if (m.includes("invalid login credentials")) {
    return "Email ou mot de passe incorrect.";
  }
  if (m.includes("email not confirmed")) {
    return "Votre adresse email n'est pas encore confirmée. Vérifiez votre boîte mail ou confirmez l'utilisateur dans Supabase Dashboard.";
  }
  if (m.includes("user already registered") || m.includes("already been registered")) {
    return "Un compte existe déjà avec cet email. Essayez de vous connecter.";
  }
  if (m.includes("password should be at least")) {
    return "Le mot de passe doit contenir au moins 6 caractères.";
  }
  if (m.includes("unable to validate email address") || m.includes("invalid format")) {
    return "Adresse email invalide.";
  }
  return message;
}
