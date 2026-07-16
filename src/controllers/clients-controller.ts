import { NextFunction, Request, Response } from 'express';
import { knex } from '@/database/knex';
import { AppError } from '@/utils/AppError';
import { z } from 'zod';
import type { UserRepository } from '@/types/user-repository';

class ClientsController {

    async index(request: Request, response: Response, next: NextFunction) {
        try {
            const clients = await knex<UserRepository>('users')
                .select('id', 'name', 'email', 'created_at', 'updated_at')
                .where({ role: 'client' })
                .orderBy('name');

            return response.json(clients);
        } catch (error) {
            next(error);
        }
    }

    async remove(request: Request, response: Response, next: NextFunction) {
        try {
            const paramsSchema = z.object({
                id: z.coerce.number().int().positive(),
            });

            const { id } = paramsSchema.parse(request.params);

            // Cliente só pode excluir a própria conta; admin pode excluir qualquer uma
            if (request.user!.role === 'client' && request.user!.id !== id) {
                throw new AppError('Unauthorized', 403);
            }

            const client = await knex<UserRepository>('users')
                .where({ id, role: 'client' })
                .first();

            if (!client) {
                throw new AppError('Client not found', 404);
            }

            await knex<UserRepository>('users').where({ id }).delete();

            return response.status(204).send();
        } catch (error) {
            next(error);
        }
    }
}

export { ClientsController };
