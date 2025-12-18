import { registerBookRoutes } from './book_routes.js';
import { registerBorrowRoutes } from './borrow_routes.js';
import { registerErrorRoutes } from './error_routes.js';

export default function registerRoutes(app) {
  registerBookRoutes(app);
  registerBorrowRoutes(app);
  registerErrorRoutes(app);
}
