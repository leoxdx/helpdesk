import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { authConfig } from '@/configs/auth';
import { AppError } from '@/utils/AppError';

interface TokenPayload {
    role: string;
    sub: string;
}

export function ensureAuthenticated(request: Request, response: Response, next: NextFunction) {
    try {
        const authHeader = request.headers.authorization;

        if (!authHeader) {
            throw new AppError('JWT token not found', 401);
        }

        const [, token] = authHeader.split(' ');

        try {
            const { role, sub } = jwt.verify(token, authConfig.jwt.secret) as TokenPayload;

            request.user = {
                id: Number(sub),
                role: role as 'admin' | 'technician' | 'client',
            };
        } catch {
            throw new AppError('Invalid JWT token', 401);
        }

        return next();
    } catch (error) {
        next(error);
    }
}
