import { Router } from 'express';
import { sessionsRoutes } from './sessions-routes';
import { usersRoutes } from './users-routes';
import { techniciansRoutes } from './technicians-routes';
import { clientsRoutes } from './clients-routes';
import { servicesRoutes } from './services-routes';
import { ticketsRoutes } from './tickets-routes';

const routes = Router();
routes.use('/sessions', sessionsRoutes);
routes.use('/users', usersRoutes);
routes.use('/technicians', techniciansRoutes);
routes.use('/clients', clientsRoutes);
routes.use('/services', servicesRoutes);
routes.use('/tickets', ticketsRoutes);

export { routes };
