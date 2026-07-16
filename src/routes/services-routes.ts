import { Router } from 'express';
import { ServicesController } from '@/controllers/services-controller';
import { ensureAuthenticated } from '@/middlewares/ensure-authenticated';
import { verifyUserAuthorization } from '@/middlewares/verify-user-authorization';

const servicesRoutes = Router();
const servicesController = new ServicesController();

servicesRoutes.use(ensureAuthenticated);

servicesRoutes.get('/', servicesController.index);
servicesRoutes.post('/', verifyUserAuthorization(['admin']), servicesController.create);
servicesRoutes.put('/:id', verifyUserAuthorization(['admin']), servicesController.update);

export { servicesRoutes };
