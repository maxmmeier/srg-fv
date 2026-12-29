import { Request, Response, NextFunction } from 'express';
import { sendContactEmail } from '../logic/emailLogic';
import { ContactOptions } from '../schemas/contactSchemas';

export async function sendContactMessage(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    // Nothing is stored, so only report success once the email is sent
    await sendContactEmail(req.body as ContactOptions);

    res.status(204).json();
  } catch (error) {
    next(error);
  }
}
