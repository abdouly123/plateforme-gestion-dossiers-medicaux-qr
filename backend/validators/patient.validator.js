import Joi from 'joi';

export const patientSchema = Joi.object({
  nom: Joi.string().trim().min(1).max(100).required()
    .messages({
      'string.empty': 'Le nom est obligatoire',
      'any.required': 'Le nom est obligatoire'
    }),

  prenom: Joi.string().trim().min(1).max(100).required()
    .messages({
      'string.empty': 'Le prénom est obligatoire',
      'any.required': 'Le prénom est obligatoire'
    }),

  email: Joi.string().email().trim().lowercase().allow('', null).optional()
    .messages({
      'string.email': 'Email invalide'
    }),

  telephone: Joi.string().trim().min(8).max(20).required()
    .messages({
      'string.empty': 'Le téléphone est obligatoire',
      'any.required': 'Le téléphone est obligatoire'
    }),

  dateNaissance: Joi.date().max('now').required()
    .messages({
      'date.base': 'Date de naissance invalide',
      'any.required': 'La date de naissance est obligatoire'
    }),

  sexe: Joi.string().valid('Homme', 'Femme', 'Masculin', 'Féminin').required()
    .messages({
      'any.only': 'Le sexe doit être Masculin ou Féminin',
      'any.required': 'Le sexe est obligatoire'
    }),

  adresse: Joi.string().trim().max(255).allow('', null).optional(),
  ville: Joi.string().trim().max(100).allow('', null).optional(),
  codePostal: Joi.string().trim().max(10).allow('', null).optional(),

  groupeSanguin: Joi.string().valid(
    'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Inconnu'
  ).default('Inconnu').optional(),

  allergies: Joi.array().items(Joi.string().trim()).optional(),
  observations: Joi.string().trim().max(2000).allow('', null).optional()
});

export const validatePatient = (req, res, next) => {
  const { error, value } = patientSchema.validate(req.body, {
    abortEarly: false,
    stripUnknown: true
  });

  if (error) {
    const messages = error.details.map(detail => detail.message);

    return res.status(400).json({
      success: false,
      message: 'Données invalides',
      errors: messages
    });
  }

  req.body = value;
  next();
};

export default validatePatient;