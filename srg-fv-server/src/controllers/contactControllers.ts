import { Request, Response, NextFunction } from 'express';
import {
  sendContactConfirmationEmail,
  sendContactMessageEmail,
} from '../logic/emailLogic';
import { ContactOptions } from '../schemas/contactSchemas';

export async function sendContactMessage(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const options = req.body as ContactOptions;

    // Nothing is stored, so only report success once the association has it
    await sendContactMessageEmail(options);

    try {
      await sendContactConfirmationEmail(options.email);
    } catch (error) {
      // The message has arrived, sending it again would only duplicate it
      console.error('Contact confirmation could not be sent', error);
    }

    res.status(204).json();
  } catch (error) {
    next(error);
  }
}
