import { z } from 'zod';

const eventFields = {
  eventCode: z.string().trim().min(1),
  name: z.string().trim().min(1),
  venue: z.string().trim().min(1),
  category: z.string().trim().min(1),
  dateTime: z.string().datetime({ offset: true }),
  ticketPrice: z.number().finite().nonnegative(),
  seatsAvailable: z.number().int().nonnegative(),
};

export const createEventSchema = z.object(eventFields).strict();
export const updateEventSchema = z.object(eventFields).partial().strict().refine(
  (value) => Object.keys(value).length > 0,
  { message: 'At least one event field must be provided' },
);

const queryPrice = z
  .string()
  .regex(/^\d+(?:\.\d+)?$/)
  .transform(Number);

export const searchEventsSchema = z
  .object({
    name: z.string().trim().min(1).optional(),
    venue: z.string().trim().min(1).optional(),
    category: z.string().trim().min(1).optional(),
    startDate: z.string().datetime({ offset: true }).optional(),
    endDate: z.string().datetime({ offset: true }).optional(),
    minPrice: queryPrice.optional(),
    maxPrice: queryPrice.optional(),
  })
  .strict()
  .refine(
    ({ minPrice, maxPrice }) =>
      minPrice === undefined || maxPrice === undefined || minPrice <= maxPrice,
    {
      message: 'minPrice must be less than or equal to maxPrice',
      path: ['maxPrice'],
    },
  )
  .refine(
    ({ startDate, endDate }) =>
      startDate === undefined || endDate === undefined || Date.parse(startDate) <= Date.parse(endDate),
    {
      message: 'startDate must be less than or equal to endDate',
      path: ['endDate'],
    },
  );
