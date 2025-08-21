import { left, right, Either } from 'fp-ts/Either';

export enum CharacterStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  DELETED = 'deleted',
  BANNED = 'banned',
}

export class CharacterStatusVO {
  private constructor(public readonly value: CharacterStatus) {}

  public static create(status: string): Either<string[], CharacterStatusVO> {
    if (!status || typeof status !== 'string') {
      return left(['Status is required and must be a string']);
    }

    const validStatuses = Object.values(CharacterStatus);
    if (!validStatuses.includes(status as CharacterStatus)) {
      return left([
        `Invalid status. Must be one of: ${validStatuses.join(', ')}`,
      ]);
    }

    return right(new CharacterStatusVO(status as CharacterStatus));
  }

  public static createActive(): CharacterStatusVO {
    return new CharacterStatusVO(CharacterStatus.ACTIVE);
  }

  public isActive(): boolean {
    return this.value === CharacterStatus.ACTIVE;
  }

  public isDeleted(): boolean {
    return this.value === CharacterStatus.DELETED;
  }

  public isBanned(): boolean {
    return this.value === CharacterStatus.BANNED;
  }

  public isInactive(): boolean {
    return this.value === CharacterStatus.INACTIVE;
  }
}
