import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      // Récupérer token
      token = req.headers.authorization.split(' ')[1];

      // Vérifier token
      const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET || 'votre-secret-jwt-tres-long-et-securise'
      );

      // Ajouter user à req
      req.user = await User.findById(decoded.id).select('-password');

      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: '❌ Utilisateur non trouvé'
        });
      }

      next();
    } catch (error) {
      console.error('❌ Erreur auth:', error);
      return res.status(401).json({
        success: false,
        message: '❌ Non autorisé - Token invalide',
        error: error.message
      });
    }
  } else {
    return res.status(401).json({
      success: false,
      message: '❌ Non autorisé - Pas de token'
    });
  }
};