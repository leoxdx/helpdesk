import { NextFunction, Request, Response } from 'express';
import { knex } from '@/database/knex';
import { AppError } from '@/utils/AppError';
import { authConfig } from '@/configs/auth';
import { compare } from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import type { UserRepository } from '@/types/user-repository';

class SessionsController {

    async create(request: Request, response: Response, next: NextFunction) {
        try {
            const bodySchema = z.object({
                email: z.string().email(),
                password: z.string().min(6),
            });

            const { email, password } = bodySchema.parse(request.body);

            const user = await knex<UserRepository>('users')
                .where({ email })
                .first();

            if (!user) {
                throw new AppError('Invalid email or password', 401);
            }

            const passwordMatched = await compare(password, user.password);

            if (!passwordMatched) {
                throw new AppError('Invalid email or password', 401);
            }

            const token = jwt.sign(
                { role: user.role },
                authConfig.jwt.secret,
                {
                    subject: String(user.id),
                    expiresIn: authConfig.jwt.expiresIn,
                }
            );

            const { password: _, ...userWithoutPassword } = user;

            return response.json({ token, user: userWithoutPassword });
        } catch (error) {
            next(error);
        }
    }
}

export { SessionsController };
