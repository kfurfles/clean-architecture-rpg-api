import { z } from 'zod';
import { Either, left, right } from 'fp-ts/Either';

const AttributesSchema = z.object({
  vitality: z
    .number()
    .int()
    .min(0, { message: 'Vitality must be a non-negative integer' }),
  strength: z
    .number()
    .int()
    .min(0, { message: 'Strength must be a non-negative integer' }),
  dexterity: z
    .number()
    .int()
    .min(0, { message: 'Dexterity must be a non-negative integer' }),
  intelligence: z
    .number()
    .int()
    .min(0, { message: 'Intelligence must be a non-negative integer' }),
});

export type AttributesProps = z.infer<typeof AttributesSchema>;

export class Attributes {
  private constructor(public readonly value: AttributesProps) {}

  public static create(props: AttributesProps): Either<string[], Attributes> {
    const result = AttributesSchema.safeParse(props);

    if (!result.success) {
      return left(
        result.error.issues.map((e) => `${e.path.join('')} ${e.message}`),
      );
    }

    return right(new Attributes(result.data));
  }
}
