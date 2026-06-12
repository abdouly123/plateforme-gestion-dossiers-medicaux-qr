/**
 * Wrapper pour les fonctions de route asynchrones.
 * Capture les erreurs et les passe au prochain middleware (gestionnaire d'erreurs global).
 * Évite d'avoir à écrire des blocs try-catch dans chaque contrôleur.
 */
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

export default asyncHandler;