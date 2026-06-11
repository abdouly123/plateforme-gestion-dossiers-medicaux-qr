import User from '../models/User.js';
import jwt from 'jsonwebtoken';
import bcryptjs from 'bcryptjs';

// ✅ Fonction pour générer token
const generateToken = (userId) => {
  return jwt.sign(
    { id: userId },
    process.env.JWT_SECRET || 'votre-secret-jwt-tres-long-et-securise',
    { expiresIn: '7d' }
  );
};

// ✅ INSCRIPTION
export const register = async (req, res) => {
  try {
    const { nom, prenom, email, password, role, specialite } = req.body;

    // Validation
    if (!nom || !prenom || !email || !password) {
      return res.status(400).json({
        success: false,
        message: '❌ Tous les champs sont obligatoires'
      });
    }

    // Vérifier si l'utilisateur existe
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({
        success: false,
        message: '❌ Cet email est déjà utilisé'
      });
    }

    // Hasher le mot de passe
    const hashedPassword = await bcryptjs.hash(password, 10);

    // Créer l'utilisateur
    const user = new User({
      nom,
      prenom,
      email,
      password: hashedPassword,
      role: role || 'medecin',
      specialite: specialite || '',
      statut: 'actif'
    });

    await user.save();

    // Générer token
    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      message: '✅ Inscription réussie',
      data: {
        user: {
          id: user._id,
          nom: user.nom,
          prenom: user.prenom,
          email: user.email,
          role: user.role
        },
        token
      }
    });
  } catch (error) {
    console.error('❌ Erreur register:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de l\'inscription',
      error: error.message
    });
  }
};

// ✅ CONNEXION
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: '❌ Email et mot de passe obligatoires'
      });
    }

    // Trouver l'utilisateur
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({
        success: false,
        message: '❌ Email ou mot de passe incorrect'
      });
    }

    // Comparer les mots de passe
    const isPasswordCorrect = await bcryptjs.compare(password, user.password);
    if (!isPasswordCorrect) {
      return res.status(401).json({
        success: false,
        message: '❌ Email ou mot de passe incorrect'
      });
    }

    // Générer token
    const token = generateToken(user._id);

    res.status(200).json({
      success: true,
      message: '✅ Connexion réussie',
      data: {
        user: {
          id: user._id,
          nom: user.nom,
          prenom: user.prenom,
          email: user.email,
          role: user.role,
          specialite: user.specialite
        },
        token
      }
    });
  } catch (error) {
    console.error('❌ Erreur login:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la connexion',
      error: error.message
    });
  }
};

// ✅ RÉCUPÉRER PROFIL UTILISATEUR (NEW)
export const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: '❌ Utilisateur non trouvé'
      });
    }

    res.status(200).json({
      success: true,
      message: '✅ Profil récupéré',
      data: user
    });
  } catch (error) {
    console.error('❌ Erreur getProfile:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération du profil',
      error: error.message
    });
  }
};

// ✅ ENDPOINT /me (NEW) - Utilisé par AuthContext
export const getCurrentUser = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: '❌ Utilisateur non trouvé'
      });
    }

    res.status(200).json({
      success: true,
      message: '✅ Utilisateur courant récupéré',
      data: user
    });
  } catch (error) {
    console.error('❌ Erreur getCurrentUser:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur',
      error: error.message
    });
  }
};

// ✅ METTRE À JOUR PROFIL
export const updateProfile = async (req, res) => {
  try {
    const { nom, prenom, specialite, telephone } = req.body;

    const user = await User.findByIdAndUpdate(
      req.user.id,
      {
        nom: nom || undefined,
        prenom: prenom || undefined,
        specialite: specialite || undefined,
        telephone: telephone || undefined
      },
      { new: true, runValidators: true }
    ).select('-password');

    res.status(200).json({
      success: true,
      message: '✅ Profil mis à jour',
      data: user
    });
  } catch (error) {
    console.error('❌ Erreur updateProfile:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour du profil',
      error: error.message
    });
  }
};

// ✅ LOGOUT
export const logout = async (req, res) => {
  try {
    res.status(200).json({
      success: true,
      message: '✅ Déconnexion réussie'
    });
  } catch (error) {
    console.error('❌ Erreur logout:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la déconnexion',
      error: error.message
    });
  }
};

// ✅ REFRESH TOKEN
export const refreshToken = async (req, res) => {
  try {
    const { token } = req.body;

    if (!token) {
      return res.status(400).json({
        success: false,
        message: '❌ Token manquant'
      });
    }

    // Vérifier le token expiré
    jwt.verify(
      token,
      process.env.JWT_SECRET || 'votre-secret-jwt-tres-long-et-securise',
      { ignoreExpiration: true }
    );

    const decoded = jwt.decode(token);
    const newToken = generateToken(decoded.id);

    res.status(200).json({
      success: true,
      message: '✅ Token rafraîchi',
      data: { token: newToken }
    });
  } catch (error) {
    console.error('❌ Erreur refreshToken:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors du rafraîchissement du token',
      error: error.message
    });
  }
};