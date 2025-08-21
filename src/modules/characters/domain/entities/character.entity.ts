import { Vocation } from '../value-objects/vocation.vo';
import { CharacterName } from '../value-objects/character-name.vo';
import { AttributesProps, Attributes } from '../value-objects/attributes.vo';
import {
  CharacterStatusVO,
  CharacterStatus,
} from '../value-objects/character-status.vo';
import { left, right, isLeft, isRight, Either } from 'fp-ts/Either';
import { v4 as uuidv4 } from 'uuid';

interface CreateParams {
  name: string;
  vocation: string;
  attrs: AttributesProps;
  status?: string;
}
export class Character {
  private constructor(
    public readonly id: string,
    public readonly name: string,
    public readonly vocation: string,
    public readonly attrs: AttributesProps,
    public readonly status: CharacterStatus,
  ) {}

  public static create(
    params: CreateParams,
    id?: string,
  ): Either<string[], Character> {
    const {
      name: nameParam,
      vocation: vocationParam,
      attrs: attrsParam,
      status: statusParam,
    } = params;

    const errors: string[] = [];
    const characterName = CharacterName.create(nameParam);
    const vocation = Vocation.create(vocationParam);
    const attrs = Attributes.create(attrsParam);
    const status = statusParam
      ? CharacterStatusVO.create(statusParam)
      : right(CharacterStatusVO.createActive());

    if (
      isRight(characterName) &&
      isRight(vocation) &&
      isRight(attrs) &&
      isRight(status)
    ) {
      const character = new Character(
        id ?? uuidv4(),
        characterName.right.value,
        vocation.right.value,
        attrs.right.value,
        status.right.value,
      );

      return right(character);
    }

    if (isLeft(characterName)) {
      errors.push(...characterName.left);
    }

    if (isLeft(vocation)) {
      errors.push(...vocation.left);
    }

    if (isLeft(attrs)) {
      errors.push(...attrs.left);
    }

    if (isLeft(status)) {
      errors.push(...status.left);
    }

    return left(errors);
  }

  public isActive(): boolean {
    return this.status === CharacterStatus.ACTIVE;
  }

  public isDeleted(): boolean {
    return this.status === CharacterStatus.DELETED;
  }

  public isBanned(): boolean {
    return this.status === CharacterStatus.BANNED;
  }

  public isInactive(): boolean {
    return this.status === CharacterStatus.INACTIVE;
  }
}
