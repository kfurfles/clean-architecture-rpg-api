import { z } from 'zod';
import { Either, left, right } from 'fp-ts/Either';

const VocationSchema = z.enum(['knight', 'paladin', 'mage'], {
  message: 'Vocation must be knight, paladin or mage',
});

export class Vocation {
  private constructor(public readonly value: string) {}

  public static create(name: string): Either<string[], Vocation> {
    const result = VocationSchema.safeParse(name);

    if (!result.success) {
      return left(result.error.issues.map((e) => e.message));
    }

    return right(new Vocation(result.data));
  }
}
