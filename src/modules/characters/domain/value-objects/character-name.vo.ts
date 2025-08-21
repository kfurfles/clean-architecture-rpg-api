import { z } from 'zod';
import { Either, left, right } from 'fp-ts/Either';

const CharacterNameSchema = z.string().min(3, {
  message: 'Character name must have at least 3 characters',
});

export class CharacterName {
  private constructor(public readonly value: string) {}

  public static create(name: string): Either<string[], CharacterName> {
    const result = CharacterNameSchema.safeParse(name);

    if (!result.success) {
      return left(result.error.issues.map((e) => e.message));
    }

    return right(new CharacterName(result.data));
  }
}
