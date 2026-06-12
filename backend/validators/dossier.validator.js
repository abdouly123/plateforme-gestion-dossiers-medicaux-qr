import Joi from 'joi';
import mongoose from 'mongoose';

const isValidObjectId = (value, helpers) => {
  if (!mongoose.Types.ObjectId.isValid(value)) {
    return helpers.error('any.invalid');
  }
  return value;
};

export const dossierSchema = Joi.object({
  patient: Joi.string().custom(isValidObjectId, 'MongoDB ObjectId').required()
    .messages({
      'any.required': 'L\'ID du patient est obligatoire.',
      'any.invalid': 'L\'ID du patient est invalide.'
    }),

  antecedentsPersonnels: Joi.string().trim().allow('', null).optional(),
  antecedentsFamiliaux: Joi.string().trim().allow('', null).optional(),

  medicamentsActuels: Joi.array().items(
    Joi.object({
      nom: Joi.string().required(),
      dosage: Joi.string().allow('', null),
      frequence: Joi.string().allow('', null)
    })
  ).optional(),

  examensComplementaires: Joi.array().items(Joi.object()).optional(),
  diagnostics: Joi.array().items(Joi.object()).optional(),
  notes: Joi.string().trim().allow('', null).optional()
});

export const validateDossier = (req, res, next) => {
  const { error, value } = dossierSchema.validate(req.body, {
    abortEarly: false,
    stripUnknown: true
  });

  if (error) {
    const messages = error.details.map(detail => detail.message);
    return res.status(400).json({
      success: false,
      message: 'Données du dossier invalides',
      errors: messages
    });
  }

  req.body = value;
  next();
};

export default validateDossier;