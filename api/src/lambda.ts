import serverless from 'serverless-http';
import { app } from './app.js';

// Lambda handler wrapping Express app
export const handler = serverless(app);
