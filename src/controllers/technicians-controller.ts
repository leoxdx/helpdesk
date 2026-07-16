import { NextFunction, Request, Response } from 'express';
import { knex } from '@/database/knex';
import { AppError } from '@/utils/AppError';
import { hash } from 'bcryptjs';
import { z } from 'zod';
import type { UserRepository } from '@/types/user-repository';
import type { TechnicianHourRepository } from '@/types/technician-hour-repository';

const hourRegex = /^([01]\d|2[0-3]):[0-5]\d$/;

class TechniciansController {

    async index(request: Request, response: Response, next: NextFunction) {
        try {
            const technicians = await knex<UserRepository>('users')
                .select('id', 'name', 'email', 'created_at', 'updated_at')
                .where({ role: 'technician' })
                .orderBy('name');

            const hours = await knex<TechnicianHourRepository>('technician_hours')
                .whereIn('technician_id', technicians.map((technician) => technician.id));

            const techniciansWithHours = technicians.map((technician) => ({
                ...technician,
                hours: hours
                    .filter((hour) => hour.technician_id === technician.id)
                    .map((hour) => hour.hour),
            }));

            return response.json(techniciansWithHours);
        } catch (error) {
            next(error);
        }
    }

    async create(request: Request, response: Response, next: NextFunction) {
        try {
            const bodySchema = z.object({
                name: z.string().trim().min(2),
                email: z.string().email(),
                password: z.string().min(6),
                hours: z.array(z.string().regex(hourRegex, 'Invalid hour format (HH:MM)')).min(1),
            });

            const { name, email, password, hours } = bodySchema.parse(request.body);

            const emailInUse = await knex<UserRepository>('users')
                .where({ email })
                .first();

            if (emailInUse) {
                throw new AppError('Email already in use', 409);
            }

            const hashedPassword = await hash(password, 8);

            const [id] = await knex<UserRepository>('users').insert({
                name,
                email,
                password: hashedPassword,
                role: 'technician',
            });

            await knex<TechnicianHourRepository>('technician_hours').insert(
                hours.map((hour) => ({ technician_id: id, hour }))
            );

            const technician = await knex<UserRepository>('users')
                .select('id', 'name', 'email', 'role', 'created_at', 'updated_at')
                .where({ id })
                .first();

            return response.status(201).json({ ...technician, hours });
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
                name: z.string().trim().min(2).optional(),
                email: z.string().email().optional(),
                hours: z.array(z.string().regex(hourRegex, 'Invalid hour format (HH:MM)')).min(1).optional(),
            });

            const { id } = paramsSchema.parse(request.params);
            const { name, email, hours } = bodySchema.parse(request.body);

            const technician = await knex<UserRepository>('users')
                .where({ id, role: 'technician' })
                .first();

            if (!technician) {
                throw new AppError('Technician not found', 404);
            }

            if (email && email !== technician.email) {
                const emailInUse = await knex<UserRepository>('users')
                    .where({ email })
                    .first();

                if (emailInUse) {
                    throw new AppError('Email already in use', 409);
                }
            }

            await knex<UserRepository>('users')
                .where({ id })
                .update({
                    name: name ?? technician.name,
                    email: email ?? technician.email,
                    updated_at: knex.fn.now(),
                });

            if (hours) {
                await knex<TechnicianHourRepository>('technician_hours')
                    .where({ technician_id: id })
                    .delete();

                await knex<TechnicianHourRepository>('technician_hours').insert(
                    hours.map((hour) => ({ technician_id: id, hour }))
                );
            }

            const updatedTechnician = await knex<UserRepository>('users')
                .select('id', 'name', 'email', 'role', 'created_at', 'updated_at')
                .where({ id })
                .first();

            const technicianHours = await knex<TechnicianHourRepository>('technician_hours')
                .where({ technician_id: id });

            return response.json({
                ...updatedTechnician,
                hours: technicianHours.map((hour) => hour.hour),
            });
        } catch (error) {
            next(error);
        }
    }
}

export { TechniciansController };
