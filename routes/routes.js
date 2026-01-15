import { registerBookRoutes } from './book_routes.js';
import { registerBorrowRoutes } from './borrow_routes.js';
import { registerErrorRoutes } from './error_routes.js';
import { registerAuthRoutes } from './auth_routes.js';

export default function registerRoutes(app) {
  registerBookRoutes(app);
  registerBorrowRoutes(app);
  registerAuthRoutes(app);
  registerErrorRoutes(app);
}
