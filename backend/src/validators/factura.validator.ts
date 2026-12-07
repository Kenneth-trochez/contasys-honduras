import Joi from 'joi';

// La fecha se valida y se guarda como texto AAAA-MM-DD. Joi.date() la convertía a medianoche UTC
// y, con la hora de Honduras (UTC-6), la factura quedaba guardada con el día anterior.
const fechaSchema = Joi.string()
  .pattern(/^\d{4}-\d{2}-\d{2}$/)
  .messages({ 'string.pattern.base': 'La fecha de emisión debe tener el formato AAAA-MM-DD.' });

const detalleSchema = Joi.object({
  id_producto: Joi.number().integer().positive().allow(null),
  descripcion_item: Joi.string().trim(),
  descripcion: Joi.string().trim(),
  cantidad: Joi.number().positive().required().messages({
    'number.base': 'La cantidad debe ser un número.',
    'number.positive': 'La cantidad debe ser mayor que 0.',
    'any.required': 'La cantidad es obligatoria.',
  }),
  precio_unitario: Joi.number().positive().required().messages({
    'number.base': 'El precio unitario debe ser un número.',
    'number.positive': 'El precio unitario debe ser mayor que 0.',
    'any.required': 'El precio unitario es obligatorio.',
  })
}).or('descripcion_item', 'descripcion').messages({
  'object.missing': 'Cada línea necesita un producto o una descripción.',
});

export const crearFacturaSchema = Joi.object({
  numero_factura: Joi.string().trim().required().messages({
    'any.required': 'El número de factura es obligatorio.',
    'string.empty': 'El número de factura es obligatorio.',
  }),
  cai: Joi.string().trim().required().messages({
    'any.required': 'El CAI es obligatorio.',
    'string.empty': 'El CAI es obligatorio.',
  }),
  id_tercero: Joi.number().integer().positive().required(),
  id_usuario_emisor: Joi.number().integer().positive().optional(),
  fecha_emision: fechaSchema.optional(),
  detalles: Joi.array().items(detalleSchema).min(1).required()
});

export const editarFacturaSchema = Joi.object({
  cai: Joi.string().trim().optional(),
  id_tercero: Joi.number().integer().positive().optional(),
  fecha_emision: fechaSchema.optional(),
  detalles: Joi.array().items(detalleSchema).min(1).optional()
}).min(1);

export const cambiarEstadoSchema = Joi.object({
  estado: Joi.string().valid('Emitida', 'Anulada', 'Pagada').required()
});
