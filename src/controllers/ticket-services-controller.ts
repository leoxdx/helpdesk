import { NextFunction, Request, Response } from 'express';
import { knex } from '@/database/knex';
import { AppError } from '@/utils/AppError';
import { z } from 'zod';
import type { ServiceRepository } from '@/types/service-repository';
import type { TicketRepository } from '@/types/ticket-repository';
import type { TicketServiceRepository } from '@/types/ticket-service-repository';

class TicketServicesController {

    // Técnico responsável adiciona um serviço extra ao chamado
    async create(request: Request, response: Response, next: NextFunction) {
        try {
            const paramsSchema = z.object({
                ticket_id: z.coerce.number().int().positive(),
            });

            const bodySchema = z.object({
                service_id: z.coerce.number().int().positive(),
            });

            const { ticket_id } = paramsSchema.parse(request.params);
            const { service_id } = bodySchema.parse(request.body);
            const user = request.user!;

            const ticket = await knex<TicketRepository>('tickets')
                .where({ id: ticket_id })
                .first();

            if (!ticket) {
                throw new AppError('Ticket not found', 404);
            }

            if (user.role === 'technician' && ticket.technician_id !== user.id) {
                throw new AppError('Unauthorized', 403);
            }

            if (ticket.status === 'closed') {
                throw new AppError('Cannot add services to a closed ticket');
            }

            const service = await knex<ServiceRepository>('services')
                .where({ id: service_id, active: true })
                .first();

            if (!service) {
                throw new AppError('Service not found or inactive', 404);
            }

            const [id] = await knex<TicketServiceRepository>('ticket_services').insert({
                ticket_id,
                service_id,
                price: service.price,
            });

            const ticketService = await knex<TicketServiceRepository>('ticket_services')
                .where({ id })
                .first();

            return response.status(201).json(ticketService);
        } catch (error) {
            next(error);
        }
    }

    async remove(request: Request, response: Response, next: NextFunction) {
        try {
            const paramsSchema = z.object({
                ticket_id: z.coerce.number().int().positive(),
                id: z.coerce.number().int().positive(),
            });

            const { ticket_id, id } = paramsSchema.parse(request.params);
            const user = request.user!;

            const ticket = await knex<TicketRepository>('tickets')
                .where({ id: ticket_id })
                .first();

            if (!ticket) {
                throw new AppError('Ticket not found', 404);
            }

            if (user.role === 'technician' && ticket.technician_id !== user.id) {
                throw new AppError('Unauthorized', 403);
            }

            if (ticket.status === 'closed') {
                throw new AppError('Cannot remove services from a closed ticket');
            }

            const ticketService = await knex<TicketServiceRepository>('ticket_services')
                .where({ id, ticket_id })
                .first();

            if (!ticketService) {
                throw new AppError('Ticket service not found', 404);
            }

            const servicesCount = await knex<TicketServiceRepository>('ticket_services')
                .where({ ticket_id })
                .count({ count: 'id' })
                .first();

            if (Number(servicesCount?.count) <= 1) {
                throw new AppError('Ticket must have at least one service');
            }

            await knex<TicketServiceRepository>('ticket_services').where({ id }).delete();

            return response.status(204).send();
        } catch (error) {
            next(error);
        }
    }
}

export { TicketServicesController };
