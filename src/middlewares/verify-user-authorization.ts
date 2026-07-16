import { Request, Response, NextFunction } from 'express';
import { AppError } from '@/utils/AppError';

export function verifyUserAuthorization(roles: string[]) {
    return (request: Request, response: Response, next: NextFunction) => {
        try {
            if (!request.user || !roles.includes(request.user.role)) {
                throw new AppError('Unauthorized', 403);
            }

            return next();
        } catch (error) {
            next(error);
        }
    };
}
