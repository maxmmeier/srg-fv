import { Request, Response, NextFunction } from 'express';
import { ApplyMembershipOptions } from '@srg-fv/srg-fv-contract/applyMembershipOptions';
import { GetMembershipPdfOptions } from '@srg-fv/srg-fv-contract/getMembershipPdfOptions';
import dotenv from 'dotenv';
import {
  addMembership as internalAddMemebership,
  createMembership as internalCreateMembership,
  getMemberships as internalGetMemberships,
  getMembership as internalGetMembership,
  getPdf as internalGetPdf,
  updateMembership as internalUpdateMembership,
  deleteMembership as internalDeleteMembership,
  MembershipData,
} from '../logic/membershipLogic';
import {
  confirmMembership as internalConfirmMembership,
  hasTooManyPendingApplications,
} from '../logic/membershipConfirmationLogic';

dotenv.config();

export async function applyMembership(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const options = req.body as ApplyMembershipOptions;

    if (await hasTooManyPendingApplications(options.email)) {
      res.status(429).json({ error: 'Too many pending applications' });
      return;
    }

    await internalAddMemebership(options);

    res.status(201).json();
  } catch (error) {
    next(error);
  }
}

export async function confirmMembership(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const confirmed = await internalConfirmMembership(req.body.token);

    res.status(confirmed ? 204 : 404).json();
  } catch (error) {
    next(error);
  }
}

export async function getMemberships(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const page = parseInt(req.query.page as string);
    const search = decodeURI(req.query.search as string);

    var members = await internalGetMemberships(page, search);

    res.status(200).json(members);
  } catch (error) {
    next(error);
  }
}

export async function getMembership(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const membership = await internalGetMembership(parseInt(req.params.id));

    const result: MembershipData = {
      lastName: membership.lastName,
      firstName: membership.firstName,
      email: membership.email,
      dateOfBirth: new Date(membership.dateOfBirth).toISOString().slice(0, 10),
      street: membership.street,
      zip: membership.zip,
      city: membership.city,
      isMemberNotAccountHolder: Boolean(membership.isMemberNotAccountHolder),
      lastNameSepa: membership.lastNameSepa,
      firstNameSepa: membership.firstNameSepa,
      streetSepa: membership.streetSepa,
      zipSepa: membership.zipSepa,
      citySepa: membership.citySepa,
      bank: membership.bank,
      bic: membership.bic,
      iban: membership.iban,
      mandate: membership.mandate,
    };

    // Keeps the bank details out of the browser cache
    res.set('Cache-Control', 'no-store').status(200).json(result);
  } catch (error) {
    next(error);
  }
}

export async function createMembership(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    await internalCreateMembership(req.body as MembershipData);

    res.status(201).json();
  } catch (error) {
    next(error);
  }
}

export async function updateMembership(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const isUpdated = await internalUpdateMembership(
      parseInt(req.params.id),
      req.body as MembershipData,
    );

    res.status(isUpdated ? 204 : 404).json();
  } catch (error) {
    next(error);
  }
}

export async function getPdf(req: Request, res: Response, next: NextFunction) {
  try {
    const options = req.body as GetMembershipPdfOptions;

    var membership = await internalGetMembership(options.id);
    var pdf = await internalGetPdf(membership);

    res.status(200).json(pdf);
  } catch (error) {
    next(error);
  }
}

export async function deleteMembership(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const id = parseInt(req.params.id);

    await internalDeleteMembership(id);

    res.status(204).json();
  } catch (error) {
    next(error);
  }
}
