import { Request, Response, Router, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import { sequelize } from '../models';
import authMiddleware from '../middlewares/auth.middleware';
/**
 * @swagger
 * tags:
 *   name: Seguridad
 *   description: Gestión de roles y usuarios
 */
const router = Router();

const mensajeError = (e: unknown): string => (e instanceof Error ? e.message : String(e));

// --- NUEVO: Middleware de Roles ---
const authorize = (...rolesPermitidos: number[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const usuario = (req as any).usuario || (req as any).user;
    if (!usuario || !rolesPermitidos.includes(usuario.id_rol)) {
      res.status(403).json({ ok: false, message: 'Acceso denegado: Se requiere rol de Administrador' });
      return;
    }
    next();
  };
};

/**
 * @swagger
 * /api/usuarios:
 *   get:
 *     summary: Listar usuarios
 *     tags: [Seguridad]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de usuarios obtenida exitosamente
 *         content:
 *           application/json:
 *             example:
 *               ok: true
 *               usuarios:
 *                 - id_usuario: 1
 *                   nombre_completo: "Oscar Sanchez"
 *                   email: "oscar@contasys.hn"
 *                   id_rol: 1
 *                   estado: "Activo"
 *                   fecha_creacion: "2026-11-30T10:00:00.000Z"
 *       401:
 *         description: No autorizado, falta token o token inválido
 *       403:
 *         description: Acceso denegado, se requiere rol de Administrador
 *       500:
 *         description: Error del servidor
 */
// 1. GET /api/usuarios - Solo Admin
router.get('/', authMiddleware, authorize(1), async (_req: Request, res: Response): Promise<void> => {
  try {
    const [usuarios] = await sequelize.query('SELECT id_usuario, nombre_completo, email, id_rol, estado, fecha_creacion FROM usuarios');
    res.json({ ok: true, usuarios });
  } catch (e) {
    res.status(500).json({ ok: false, message: mensajeError(e) });
  }
});

/**
 * @swagger
 * /api/usuarios:
 *   post:
 *     summary: Crear un usuario
 *     tags: [Seguridad]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           example:
 *             nombre_completo: "Oscar Sanchez"
 *             email: "oscar@contasys.hn"
 *             password: "123456"
 *             id_rol: 2
 *     responses:
 *       201:
 *         description: Usuario creado correctamente
 *         content:
 *           application/json:
 *             example:
 *               ok: true
 *               message: "Usuario creado correctamente"
 *       400:
 *         description: Faltan datos
 *       401:
 *         description: No autorizado
 *       403:
 *         description: Acceso denegado, se requiere rol de Administrador
 *       409:
 *         description: Correo ya registrado por otro usuario
 *       500:
 *         description: Error del servidor
 */
// 2. POST /api/usuarios - Solo Admin
router.post('/', authMiddleware, authorize(1), async (req: Request, res: Response): Promise<void> => {
  try {
    const { nombre_completo, email, password, id_rol } = req.body;
    if (!nombre_completo || !email || !password || !id_rol) {
      res.status(400).json({ ok: false, message: 'Faltan datos' });
      return;
    }
    if (password.length < 8) {
      res.status(400).json({ ok: false, message: 'La contraseña debe tener al menos 8 caracteres' });
      return;
    }
    const [existe] = await sequelize.query(
      `SELECT id_usuario FROM usuarios WHERE email = :email`,
      { replacements: { email } }
    );
    if ((existe as any[]).length > 0) {
      res.status(409).json({ ok: false, message: 'Ya existe un usuario con ese correo electrónico' });
      return;
    }
    const hash = await bcrypt.hash(password, 10);
    await sequelize.query(
      `INSERT INTO usuarios (nombre_completo, email, password_hash, id_rol, estado, fecha_creacion) VALUES (:nombre_completo, :email, :hash, :id_rol, 'Activo', NOW())`,
      { replacements: { nombre_completo, email, hash, id_rol } }
    );
    res.status(201).json({ ok: true, message: 'Usuario creado correctamente' });
  } catch (e) {
    console.log(e);
    res.status(500).json({ ok: false, message: mensajeError(e) });
  }
});

/**
 * @swagger
 * /api/usuarios/{id}:
 *   put:
 *     summary: Actualizar un usuario
 *     tags: [Seguridad]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del usuario
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           example:
 *             nombre_completo: "Oscar Sanchez Actualizado"
 *             email: "oscar@contasys.hn"
 *             id_rol: 2
 *     responses:
 *       200:
 *         description: Usuario actualizado correctamente
 *       400:
 *         description: Faltan datos
 *       401:
 *         description: No autorizado
 *       403:
 *         description: Acceso denegado, se requiere rol de Administrador
 *       409:
 *         description: Correo ya registrado por otro usuario
 *       500:
 *         description: Error del servidor
 */
// 3. PUT - Solo Admin
router.put('/:id', authMiddleware, authorize(1), async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { nombre_completo, email, id_rol } = req.body;
    if (!nombre_completo || !email || !id_rol) {
      res.status(400).json({ ok: false, message: 'Faltan datos' });
      return;
    }
    const [existe] = await sequelize.query(
      `SELECT id_usuario FROM usuarios WHERE email = :email AND id_usuario != :id`,
      { replacements: { email, id } }
    );
    if ((existe as any[]).length > 0) {
      res.status(409).json({ ok: false, message: 'Ya existe un usuario con ese correo electrónico' });
      return;
    }
    await sequelize.query(
      `UPDATE usuarios SET nombre_completo=:nombre_completo, email=:email, id_rol=:id_rol WHERE id_usuario=:id`,
      { replacements: { nombre_completo, email, id_rol, id } }
    );
    res.json({ ok: true, message: 'Usuario actualizado correctamente' });
  } catch (e) {
    res.status(500).json({ ok: false, message: mensajeError(e) });
  }
});

/**
 * @swagger
 * /api/usuarios/{id}/estado:
 *   patch:
 *     summary: Activar / Inactivar un usuario
 *     tags: [Seguridad]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del usuario
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           example:
 *             estado: "Inactivo"
 *     responses:
 *       200:
 *         description: Estado actualizado correctamente
 *       400:
 *         description: Estado debe ser Activo o Inactivo
 *       401:
 *         description: No autorizado
 *       403:
 *         description: Acceso denegado, se requiere rol de Administrador
 *       500:
 *         description: Error del servidor
 */
// 4. PATCH estado - Solo Admin
router.patch('/:id/estado', authMiddleware, authorize(1), async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { estado } = req.body;
    if (estado !== 'Activo' && estado !== 'Inactivo') {
      res.status(400).json({ ok: false, message: 'Estado debe ser Activo o Inactivo' });
      return;
    }
    await sequelize.query(
      `UPDATE usuarios SET estado=:estado WHERE id_usuario=:id`,
      { replacements: { estado, id } }
    );
    res.json({ ok: true, message: `Usuario ${estado} correctamente` });
  } catch (e) {
    res.status(500).json({ ok: false, message: mensajeError(e) });
  }
});

export default router;