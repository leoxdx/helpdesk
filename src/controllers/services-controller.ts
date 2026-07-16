import { NextFunction, Request, Response } from 'express';
import { knex } from '@/database/knex';
import { AppError } from '@/utils/AppError';
import { z } from 'zod';
import type { ServiceRepository } from '@/types/service-repository';

class ServicesController {

    async index(request: Request, response: Response, next: NextFunction) {
        try {
            const querySchema = z.object({
                active: z.coerce.boolean().optional(),
            });

            const { active } = querySchema.parse(request.query);

            const services = await knex<ServiceRepository>('services')
                .modify((query) => {
                    if (active !== undefined) {
                        query.where({ active });
                    }
                })
                .orderBy('title');

            return response.json(services);
        } catch (error) {
            next(error);
        }
    }

    async create(request: Request, response: Response, next: NextFunction) {
        try {
            const bodySchema = z.object({
                title: z.string().trim().min(2),
                price: z.coerce.number().positive(),
            });

            const { title, price } = bodySchema.parse(request.body);

            const [id] = await knex<ServiceRepository>('services').insert({ title, price });

            const service = await knex<ServiceRepository>('services').where({ id }).first();

            return response.status(201).json(service);
        } catch (error) {
            next(error);
        }
    }

    async update(request: Request, response: Response, next: NextFunction) {
        try {
            const paramsSchema = z.object({
                id: z.coerce.number().int().positive(),
            });

            const bodySchema = z.object({
                title: z.string().trim().min(2).optional(),
                price: z.coerce.number().positive().optional(),
                active: z.boolean().optional(),
            });

            const { id } = paramsSchema.parse(request.params);
            const { title, price, active } = bodySchema.parse(request.body);

            const service = await knex<ServiceRepository>('services')
                .where({ id })
                .first();

            if (!service) {
                throw new AppError('Service not found', 404);
            }

            await knex<ServiceRepository>('services')
                .where({ id })
                .update({
                    title: title ?? service.title,
                    price: price ?? service.price,
                    active: active ?? service.active,
                    updated_at: knex.fn.now(),
                });

            const updatedService = await knex<ServiceRepository>('services')
                .where({ id })
                .first();

            return response.json(updatedService);
        } catch (error) {
            next(error);
        }
    }
}

export { ServicesController };
