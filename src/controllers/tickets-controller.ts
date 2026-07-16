import { NextFunction, Request, Response } from 'express';
import { knex } from '@/database/knex';
import { AppError } from '@/utils/AppError';
import { z } from 'zod';
import type { UserRepository } from '@/types/user-repository';
import type { ServiceRepository } from '@/types/service-repository';
import type { TicketRepository } from '@/types/ticket-repository';
import type { TicketServiceRepository } from '@/types/ticket-service-repository';

class TicketsController {

    // Admin vê todos, técnico vê os seus, cliente vê os seus
    async index(request: Request, response: Response, next: NextFunction) {
        try {
            const { id, role } = request.user!;

            const tickets = await knex<TicketRepository>('tickets')
                .select(
                    'tickets.id',
                    'tickets.description',
                    'tickets.status',
                    'tickets.client_id',
                    'clients.name as client_name',
                    'tickets.technician_id',
                    'technicians.name as technician_name',
                    'tickets.created_at',
                    'tickets.updated_at'
                )
                .join('users as clients', 'clients.id', 'tickets.client_id')
                .join('users as technicians', 'technicians.id', 'tickets.technician_id')
                .modify((query) => {
                    if (role === 'client') {
                        query.where('tickets.client_id', id);
                    }

                    if (role === 'technician') {
                        query.where('tickets.technician_id', id);
                    }
                })
                .orderBy('tickets.created_at', 'desc');

            return response.json(tickets);
        } catch (error) {
            next(error);
        }
    }

    async show(request: Request, response: Response, next: NextFunction) {
        try {
            const paramsSchema = z.object({
                id: z.coerce.number().int().positive(),
            });

            const { id } = paramsSchema.parse(request.params);
            const user = request.user!;

            const ticket = await knex<TicketRepository>('tickets')
                .select(
                    'tickets.id',
                    'tickets.description',
                    'tickets.status',
                    'tickets.client_id',
                    'clients.name as client_name',
                    'tickets.technician_id',
                    'technicians.name as technician_name',
                    'tickets.created_at',
                    'tickets.updated_at'
                )
                .join('users as clients', 'clients.id', 'tickets.client_id')
                .join('users as technicians', 'technicians.id', 'tickets.technician_id')
                .where('tickets.id', id)
                .first();

            if (!ticket) {
                throw new AppError('Ticket not found', 404);
            }

            const isOwner = ticket.client_id === user.id || ticket.technician_id === user.id;

            if (user.role !== 'admin' && !isOwner) {
                throw new AppError('Unauthorized', 403);
            }

            const services = await knex<TicketServiceRepository>('ticket_services')
                .select(
                    'ticket_services.id',
                    'ticket_services.service_id',
                    'services.title',
                    'ticket_services.price'
                )
                .join('services', 'services.id', 'ticket_services.service_id')
                .where({ ticket_id: id });

            const total = services.reduce((sum, service) => sum + Number(service.price), 0);

            return response.json({ ...ticket, services, total });
        } catch (error) {
            next(error);
        }
    }

    // Cliente abre um chamado escolhendo um serviço; técnico é atribuído automaticamente
    async create(request: Request, response: Response, next: NextFunction) {
        try {
            const bodySchema = z.object({
                service_id: z.coerce.number().int().positive(),
                description: z.string().trim().min(5),
            });

            const { service_id, description } = bodySchema.parse(request.body);
            const client_id = request.user!.id;

            const service = await knex<ServiceRepository>('services')
                .where({ id: service_id, active: true })
                .first();

            if (!service) {
                throw new AppError('Service not found or inactive', 404);
            }

            // Atribui o técnico com menos chamados não encerrados
            const technician = await knex<UserRepository>('users')
                .select('users.id')
                .leftJoin('tickets', function () {
                    this.on('tickets.technician_id', 'users.id')
                        .andOnVal('tickets.status', '<>', 'closed');
                })
                .where('users.role', 'technician')
                .groupBy('users.id')
                .orderByRaw('COUNT(tickets.id) ASC')
                .first();

            if (!technician) {
                throw new AppError('No technician available', 404);
            }

            const [id] = await knex<TicketRepository>('tickets').insert({
                client_id,
                technician_id: technician.id,
                description,
            });

            await knex<TicketServiceRepository>('ticket_services').insert({
                ticket_id: id,
                service_id,
                price: service.price,
            });

            const ticket = await knex<TicketRepository>('tickets').where({ id }).first();

            return response.status(201).json(ticket);
        } catch (error) {
            next(error);
        }
    }

    // Técnico responsável ou admin altera o status
    async updateStatus(request: Request, response: Response, next: NextFunction) {
        try {
            const paramsSchema = z.object({
                id: z.coerce.number().int().positive(),
            });

            const bodySchema = z.object({
                status: z.enum(['open', 'in_progress', 'closed']),
            });

            const { id } = paramsSchema.parse(request.params);
            const { status } = bodySchema.parse(request.body);
            const user = request.user!;

            const ticket = await knex<TicketRepository>('tickets')
                .where({ id })
                .first();

            if (!ticket) {
                throw new AppError('Ticket not found', 404);
            }

            if (user.role === 'technician' && ticket.technician_id !== user.id) {
                throw new AppError('Unauthorized', 403);
            }

            await knex<TicketRepository>('tickets')
                .where({ id })
                .update({
                    status,
                    updated_at: knex.fn.now(),
                });

            const updatedTicket = await knex<TicketRepository>('tickets')
                .where({ id })
                .first();

            return response.json(updatedTicket);
        } catch (error) {
            next(error);
        }
    }
}

export { TicketsController };
