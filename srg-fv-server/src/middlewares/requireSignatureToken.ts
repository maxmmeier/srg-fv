import { Request, Response, NextFunction } from 'express';
import { hasSignatureRequest } from '../logic/membershipSignatureLogic';
import { tokenOptionsSchema } from '../schemas/membershipSchemas';

// Checking the images is expensive, so only do it for people with a valid link
export async function requireSignatureToken(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const { data } = tokenOptionsSchema.safeParse(req.body);

    if (!data) {
      res.status(400).json({ error: 'Invalid data' });
      return;
    }
    if (!(await hasSignatureRequest(data.token))) {
      res.status(404).json();
      return;
    }

    next();
  } catch (error) {
    next(error);
  }
}
