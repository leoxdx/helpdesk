import { Router } from 'express';
import { ClientsController } from '@/controllers/clients-controller';
import { ensureAuthenticated } from '@/middlewares/ensure-authenticated';
import { verifyUserAuthorization } from '@/middlewares/verify-user-authorization';

const clientsRoutes = Router();
const clientsController = new ClientsController();

clientsRoutes.use(ensureAuthenticated);

clientsRoutes.get('/', verifyUserAuthorization(['admin']), clientsController.index);
clientsRoutes.delete('/:id', verifyUserAuthorization(['admin', 'client']), clientsController.remove);

export { clientsRoutes };
