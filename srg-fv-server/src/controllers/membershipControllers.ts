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
  toMembershipData,
} from '../logic/membershipLogic';
import {
  confirmMembership as internalConfirmMembership,
  hasTooManyPendingApplications,
} from '../logic/membershipConfirmationLogic';
import {
  getMembershipToSign as internalGetMembershipToSign,
  requestSignature as internalRequestSignature,
  signMembership as internalSignMembership,
} from '../logic/membershipSignatureLogic';

dotenv.config();

// Works because there is only one server process, see docker-compose.yml
let lastApplication: Promise<unknown> = Promise.resolve();

// Otherwise parallel applications would all be counted before any is saved.
// Do not nest calls, they would wait for each other forever.
function oneAtATime<T>(action: () => Promise<T>): Promise<T> {
  const result = lastApplication.then(action);
  // A failed application must not block the next ones
  lastApplication = result.catch(() => {});

  return result;
}

export async function applyMembership(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const options = req.body as ApplyMembershipOptions;

    const isAccepted = await oneAtATime(async () => {
      if (await hasTooManyPendingApplications(options.email)) return false;

      await internalAddMemebership(options);
      return true;
    });

    if (!isAccepted) {
      res.status(429).json({ error: 'Too many pending applications' });
      return;
    }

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

    // Keeps the bank details out of the browser cache
    res
      .set('Cache-Control', 'no-store')
      .status(200)
      .json({
        ...toMembershipData(membership),
        signatureStatus: membership.signatureStatus,
      });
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
    const { mayDeleteSignatures, ...data } = req.body as MembershipData & {
      mayDeleteSignatures: boolean;
    };
    const result = await internalUpdateMembership(
      parseInt(req.params.id),
      data,
      mayDeleteSignatures,
    );
    const status = { updated: 204, notFound: 404, wouldDeleteSignatures: 409 };

    res.status(status[result]).json();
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

export async function requestSignature(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const isRequested = await internalRequestSignature(parseInt(req.params.id));

    res.status(isRequested ? 204 : 409).json();
  } catch (error) {
    next(error);
  }
}

export async function getMembershipToSign(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const membership = await internalGetMembershipToSign(req.body.token);

    res.status(membership ? 200 : 404).json(membership);
  } catch (error) {
    next(error);
  }
}

export async function signMembership(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const isSigned = await internalSignMembership(req.body);

    res.status(isSigned ? 204 : 404).json();
  } catch (error) {
    next(error);
  }
}
