/**
 * Seed de demostración para el portfolio.
 *
 * - Crea el agente público `demo@helpdesk.com` (rol AGENT, sin permisos de administración).
 * - Crea clientes y tickets realistas en distintos estados, con comentarios y auditoría.
 * - Borra los datos de prueba (ticket "BBDD BORRADA" y cuentas basura).
 * - Rota la password del admin si todavía es la del seed original.
 *
 * Es idempotente: se puede volver a correr sin duplicar tickets.
 */
import { PrismaClient, Role, TicketStatus, TicketPriority, AuditAction } from '@prisma/client';
import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';

const prisma = new PrismaClient();

const DEMO_EMAIL = 'demo@helpdesk.com';
const DEMO_PASSWORD = 'Demo2026!';

const hoursAgo = (hours: number) => new Date(Date.now() - hours * 60 * 60 * 1000);

async function upsertUser(data: {
  email: string;
  name: string;
  role: Role;
  password: string;
}) {
  return prisma.user.upsert({
    where: { email: data.email },
    update: { name: data.name, role: data.role },
    create: data,
  });
}

async function main(): Promise<void> {
  console.log('Seeding demo data...');

  const demoPasswordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  const demo = await prisma.user.upsert({
    where: { email: DEMO_EMAIL },
    update: {
      name: 'Agente Demo',
      role: Role.AGENT,
      password: demoPasswordHash,
    },
    create: {
      email: DEMO_EMAIL,
      name: 'Agente Demo',
      role: Role.AGENT,
      password: demoPasswordHash,
    },
  });

  const lucia = await upsertUser({
    email: 'lucia.fernandez@example.com',
    name: 'Lucía Fernández',
    role: Role.CUSTOMER,
    password: await bcrypt.hash(crypto.randomUUID(), 10),
  });

  const marcos = await upsertUser({
    email: 'marcos.perez@example.com',
    name: 'Marcos Pérez',
    role: Role.CUSTOMER,
    password: await bcrypt.hash(crypto.randomUUID(), 10),
  });

  const sofia = await upsertUser({
    email: 'sofia.ramos@example.com',
    name: 'Sofía Ramos',
    role: Role.CUSTOMER,
    password: await bcrypt.hash(crypto.randomUUID(), 10),
  });

  const tickets = [
    {
      title: 'No puedo exportar el reporte mensual',
      description:
        'Cada vez que intento descargar el reporte de octubre la pantalla queda en «Generando…» y el archivo nunca baja. Probé en Chrome y en Firefox.',
      status: TicketStatus.OPEN,
      priority: TicketPriority.URGENT,
      creatorId: lucia.id,
      assignedToId: null,
      createdAt: hoursAgo(3),
      updatedAt: hoursAgo(3),
      comments: [
        {
          authorId: lucia.id,
          content: 'Adjunto captura del error. Empezó el lunes y sigue igual.',
          createdAt: hoursAgo(2),
        },
      ],
      auditLogs: [
        { userId: lucia.id, action: AuditAction.CREATED, details: 'Ticket creado por la cliente', createdAt: hoursAgo(3) },
        { userId: lucia.id, action: AuditAction.COMMENT_ADDED, details: 'Comentario agregado por la cliente', createdAt: hoursAgo(2) },
      ],
    },
    {
      title: 'Error al iniciar sesión con Google',
      description:
        'Al elegir «Continuar con Google» vuelve al login sin mostrar ningún mensaje. Con email y contraseña entra sin problema.',
      status: TicketStatus.IN_PROGRESS,
      priority: TicketPriority.HIGH,
      creatorId: marcos.id,
      assignedToId: demo.id,
      createdAt: hoursAgo(26),
      updatedAt: hoursAgo(20),
      comments: [
        {
          authorId: demo.id,
          content: 'Gracias por el detalle. ¿Podés indicarme navegador y si tenés algún bloqueador de terceros activo?',
          createdAt: hoursAgo(24),
        },
        {
          authorId: marcos.id,
          content: 'Chrome 141, sin bloqueadores. Lo probé en incógnito y pasa igual.',
          createdAt: hoursAgo(20),
        },
      ],
      auditLogs: [
        { userId: marcos.id, action: AuditAction.CREATED, details: 'Ticket creado por el cliente', createdAt: hoursAgo(26) },
        { userId: demo.id, action: AuditAction.ASSIGNED, details: 'Asignado al agente Agente Demo', createdAt: hoursAgo(25) },
        { userId: demo.id, action: AuditAction.STATUS_CHANGED, details: 'Estado cambiado de OPEN a IN_PROGRESS', createdAt: hoursAgo(25) },
        { userId: demo.id, action: AuditAction.COMMENT_ADDED, details: 'Comentario agregado por el agente', createdAt: hoursAgo(24) },
        { userId: marcos.id, action: AuditAction.COMMENT_ADDED, details: 'Comentario agregado por el cliente', createdAt: hoursAgo(20) },
      ],
    },
    {
      title: 'El correo de confirmación llega duplicado',
      description:
        'Cada vez que abro un ticket me llegan dos correos idénticos con el mismo número de expediente.',
      status: TicketStatus.RESOLVED,
      priority: TicketPriority.MEDIUM,
      creatorId: sofia.id,
      assignedToId: demo.id,
      createdAt: hoursAgo(74),
      updatedAt: hoursAgo(50),
      comments: [
        {
          authorId: demo.id,
          content: 'Era un reintento automático del proveedor de correo. Lo desactivamos y quedó corregido.',
          createdAt: hoursAgo(60),
        },
        {
          authorId: sofia.id,
          content: 'Perfecto, ahora recibo una sola confirmación. ¡Gracias!',
          createdAt: hoursAgo(50),
        },
      ],
      auditLogs: [
        { userId: sofia.id, action: AuditAction.CREATED, details: 'Ticket creado por la cliente', createdAt: hoursAgo(74) },
        { userId: demo.id, action: AuditAction.ASSIGNED, details: 'Asignado al agente Agente Demo', createdAt: hoursAgo(70) },
        { userId: demo.id, action: AuditAction.COMMENT_ADDED, details: 'Comentario agregado por el agente', createdAt: hoursAgo(60) },
        { userId: demo.id, action: AuditAction.STATUS_CHANGED, details: 'Estado cambiado de IN_PROGRESS a RESOLVED', createdAt: hoursAgo(55) },
        { userId: sofia.id, action: AuditAction.COMMENT_ADDED, details: 'Comentario agregado por la cliente', createdAt: hoursAgo(50) },
      ],
    },
    {
      title: 'Cambiar el logo del encabezado',
      description:
        'Necesitamos reemplazar el logo de la barra superior por la versión nueva de la marca.',
      status: TicketStatus.CLOSED,
      priority: TicketPriority.LOW,
      creatorId: lucia.id,
      assignedToId: demo.id,
      createdAt: hoursAgo(146),
      updatedAt: hoursAgo(120),
      comments: [
        {
          authorId: demo.id,
          content: 'Actualizado en producción. Cierro el expediente.',
          createdAt: hoursAgo(121),
        },
      ],
      auditLogs: [
        { userId: lucia.id, action: AuditAction.CREATED, details: 'Ticket creado por la cliente', createdAt: hoursAgo(146) },
        { userId: demo.id, action: AuditAction.ASSIGNED, details: 'Asignado al agente Agente Demo', createdAt: hoursAgo(140) },
        { userId: demo.id, action: AuditAction.COMMENT_ADDED, details: 'Comentario agregado por el agente', createdAt: hoursAgo(121) },
        { userId: demo.id, action: AuditAction.STATUS_CHANGED, details: 'Estado cambiado de RESOLVED a CLOSED', createdAt: hoursAgo(120) },
      ],
    },
  ];

  for (const ticket of tickets) {
    const existing = await prisma.ticket.findFirst({ where: { title: ticket.title } });
    if (existing) {
      console.log('Ticket already exists, skipping:', ticket.title);
      continue;
    }

    const { comments, auditLogs, ...data } = ticket;
    const created = await prisma.ticket.create({
      data: {
        ...data,
        comments: { create: comments },
        auditLogs: { create: auditLogs },
      },
    });

    console.log('Ticket created:', created.title);
  }

  // Limpieza de datos de prueba
  const removedTickets = await prisma.ticket.deleteMany({ where: { title: 'BBDD BORRADA' } });
  if (removedTickets.count > 0) console.log('Deleted test ticket: BBDD BORRADA');

  const junkEmails = ['a@a.com', 'admin@admin.com', 'cliente@ejemplo.com'];
  for (const email of junkEmails) {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) continue;

    const [created, assigned, comments, logs] = await Promise.all([
      prisma.ticket.count({ where: { creatorId: user.id } }),
      prisma.ticket.count({ where: { assignedToId: user.id } }),
      prisma.comment.count({ where: { authorId: user.id } }),
      prisma.auditLog.count({ where: { userId: user.id } }),
    ]);

    if (created + assigned + comments + logs > 0) {
      console.log('User has related records, skipping:', email);
      continue;
    }

    await prisma.user.delete({ where: { id: user.id } });
    console.log('Deleted junk user:', email);
  }

  // Rotar la password pública del admin, sólo si sigue siendo la del seed original.
  const admin = await prisma.user.findUnique({ where: { email: 'admin@helpdesk.com' } });
  if (admin && (await bcrypt.compare('Password123!', admin.password))) {
    const newPassword = `Hd!${crypto.randomBytes(9).toString('base64url')}`;
    await prisma.user.update({
      where: { id: admin.id },
      data: { password: await bcrypt.hash(newPassword, 10) },
    });
    console.log('ADMIN PASSWORD ROTADA (guardala, no se vuelve a mostrar):', newPassword);
  }

  console.log('\nDemo ready:');
  console.log(`  ${DEMO_EMAIL} / ${DEMO_PASSWORD}  (AGENT)`);
}

main()
  .catch((e: unknown) => {
    console.error('Seed demo error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
