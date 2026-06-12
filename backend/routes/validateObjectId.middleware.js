import mongoose from 'mongoose';

/**
 * Middleware pour valider un ou plusieurs paramètres d'URL en tant qu'ObjectId MongoDB.
 */
const validateObjectId = (...paramNames) => (req, res, next) => {
  for (const name of paramNames) {
    if (req.params[name] && !mongoose.Types.ObjectId.isValid(req.params[name])) {
      return res.status(400).json({ success: false, message: `L'ID '${name}' est invalide.` });
    }
  }
  next();
};

export default validateObjectId;