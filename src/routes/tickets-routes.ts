import { Router } from 'express';
import { TicketsController } from '@/controllers/tickets-controller';
import { TicketServicesController } from '@/controllers/ticket-services-controller';
import { ensureAuthenticated } from '@/middlewares/ensure-authenticated';
import { verifyUserAuthorization } from '@/middlewares/verify-user-authorization';

const ticketsRoutes = Router();
const ticketsController = new TicketsController();
const ticketServicesController = new TicketServicesController();

ticketsRoutes.use(ensureAuthenticated);

ticketsRoutes.get('/', ticketsController.index);
ticketsRoutes.get('/:id', ticketsController.show);
ticketsRoutes.post('/', verifyUserAuthorization(['client']), ticketsController.create);
ticketsRoutes.patch('/:id/status', verifyUserAuthorization(['admin', 'technician']), ticketsController.updateStatus);

ticketsRoutes.post('/:ticket_id/services', verifyUserAuthorization(['admin', 'technician']), ticketServicesController.create);
ticketsRoutes.delete('/:ticket_id/services/:id', verifyUserAuthorization(['admin', 'technician']), ticketServicesController.remove);

export { ticketsRoutes };
