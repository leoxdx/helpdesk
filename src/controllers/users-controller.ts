import { NextFunction, Request, Response } from 'express';
import { knex } from '@/database/knex';
import { AppError } from '@/utils/AppError';
import { hash } from 'bcryptjs';
import { z } from 'zod';
import type { UserRepository } from '@/types/user-repository';

class UsersController {

    // Cadastro público de cliente
    async create(request: Request, response: Response, next: NextFunction) {
        try {
            const bodySchema = z.object({
                name: z.string().trim().min(2),
                email: z.string().email(),
                password: z.string().min(6),
            });

            const { name, email, password } = bodySchema.parse(request.body);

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
                role: 'client',
            });

            const user = await knex<UserRepository>('users')
                .select('id', 'name', 'email', 'role', 'created_at', 'updated_at')
                .where({ id })
                .first();

            return response.status(201).json(user);
        } catch (error) {
            next(error);
        }
    }

    // Usuário autenticado atualiza o próprio perfil
    async update(request: Request, response: Response, next: NextFunction) {
        try {
            const bodySchema = z.object({
                name: z.string().trim().min(2).optional(),
                email: z.string().email().optional(),
                password: z.string().min(6).optional(),
            });

            const { name, email, password } = bodySchema.parse(request.body);
            const userId = request.user!.id;

            const user = await knex<UserRepository>('users')
                .where({ id: userId })
                .first();

            if (!user) {
                throw new AppError('User not found', 404);
            }

            if (email && email !== user.email) {
                const emailInUse = await knex<UserRepository>('users')
                    .where({ email })
                    .first();

                if (emailInUse) {
                    throw new AppError('Email already in use', 409);
                }
            }

            await knex<UserRepository>('users')
                .where({ id: userId })
                .update({
                    name: name ?? user.name,
                    email: email ?? user.email,
                    password: password ? await hash(password, 8) : user.password,
                    updated_at: knex.fn.now(),
                });

            const updatedUser = await knex<UserRepository>('users')
                .select('id', 'name', 'email', 'role', 'created_at', 'updated_at')
                .where({ id: userId })
                .first();

            return response.json(updatedUser);
        } catch (error) {
            next(error);
        }
    }
}

export { UsersController };
