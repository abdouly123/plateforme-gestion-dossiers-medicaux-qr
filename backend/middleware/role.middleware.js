const checkRole = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return res.status(403).json({
      success: false,
      message: 'Accès interdit : Rôle insuffisant',
    });
  }
  next();
};

export default checkRole;