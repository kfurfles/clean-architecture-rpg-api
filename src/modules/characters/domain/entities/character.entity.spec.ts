import { Character } from './character.entity';
import { isLeft, isRight } from 'fp-ts/Either';

describe('Character Entity', () => {
  const validCharacterParams = {
    name: 'Aragorn',
    vocation: 'knight',
    attrs: {
      vitality: 10,
      strength: 8,
      dexterity: 6,
      intelligence: 4,
    },
  };

  describe('create', () => {
    describe('when all parameters are valid', () => {
      it('should create a character successfully', () => {
        const result = Character.create(validCharacterParams);

        expect(isRight(result)).toBe(true);

        if (isRight(result)) {
          const character = result.right;
          expect(character.id).toBeDefined();
          expect(character.id).toHaveLength(36);
          expect(character.name).toBe('Aragorn');
          expect(character.vocation).toBe('knight');
          expect(character.attrs).toEqual({
            vitality: 10,
            strength: 8,
            dexterity: 6,
            intelligence: 4,
          });
        }
      });

      it('should generate unique IDs for different characters', () => {
        const result1 = Character.create(validCharacterParams);
        const result2 = Character.create({
          ...validCharacterParams,
          name: 'Legolas',
        });

        expect(isRight(result1)).toBe(true);
        expect(isRight(result2)).toBe(true);

        if (isRight(result1) && isRight(result2)) {
          expect(result1.right.id).not.toBe(result2.right.id);
        }
      });
    });

    describe('when character name is invalid', () => {
      it('should return an error for names shorter than 3 characters', () => {
        const result = Character.create({
          ...validCharacterParams,
          name: 'Jo',
        });

        expect(isLeft(result)).toBe(true);

        if (isLeft(result)) {
          expect(result.left).toContain(
            'Character name must have at least 3 characters',
          );
        }
      });

      it('should return an error for empty names', () => {
        const result = Character.create({
          ...validCharacterParams,
          name: '',
        });

        expect(isLeft(result)).toBe(true);

        if (isLeft(result)) {
          expect(result.left).toContain(
            'Character name must have at least 3 characters',
          );
        }
      });
    });

    describe('when vocation is invalid', () => {
      it('should return an error for invalid vocation', () => {
        const result = Character.create({
          ...validCharacterParams,
          vocation: 'warrior',
        });

        expect(isLeft(result)).toBe(true);

        if (isLeft(result)) {
          expect(result.left).toContain(
            'Vocation must be knight, paladin or mage',
          );
        }
      });

      it('should return an error for empty vocation', () => {
        const result = Character.create({
          ...validCharacterParams,
          vocation: '',
        });

        expect(isLeft(result)).toBe(true);

        if (isLeft(result)) {
          expect(result.left).toContain(
            'Vocation must be knight, paladin or mage',
          );
        }
      });
    });

    describe('when attributes are invalid', () => {
      it('should return an error for negative vitality', () => {
        const result = Character.create({
          ...validCharacterParams,
          attrs: {
            ...validCharacterParams.attrs,
            vitality: -1,
          },
        });

        expect(isLeft(result)).toBe(true);

        if (isLeft(result)) {
          expect(result.left[0]).toContain(
            'Vitality must be a non-negative integer',
          );
        }
      });

      it('should return an error for negative strength', () => {
        const result = Character.create({
          ...validCharacterParams,
          attrs: {
            ...validCharacterParams.attrs,
            strength: -5,
          },
        });

        expect(isLeft(result)).toBe(true);

        if (isLeft(result)) {
          expect(result.left[0]).toContain(
            'Strength must be a non-negative integer',
          );
        }
      });

      it('should return an error for negative dexterity', () => {
        const result = Character.create({
          ...validCharacterParams,
          attrs: {
            ...validCharacterParams.attrs,
            dexterity: -3,
          },
        });

        expect(isLeft(result)).toBe(true);

        if (isLeft(result)) {
          expect(result.left[0]).toContain(
            'Dexterity must be a non-negative integer',
          );
        }
      });

      it('should return an error for negative intelligence', () => {
        const result = Character.create({
          ...validCharacterParams,
          attrs: {
            ...validCharacterParams.attrs,
            intelligence: -2,
          },
        });

        expect(isLeft(result)).toBe(true);

        if (isLeft(result)) {
          expect(result.left[0]).toContain(
            'Intelligence must be a non-negative integer',
          );
        }
      });

      it('should return an error for non-integer attributes', () => {
        const result = Character.create({
          ...validCharacterParams,
          attrs: {
            vitality: 10.5,
            strength: 8,
            dexterity: 6,
            intelligence: 4,
          },
        });

        expect(isLeft(result)).toBe(true);

        if (isLeft(result)) {
          expect(result.left[0]).toContain('expected int, received number');
        }
      });
    });

    describe('boundary value testing', () => {
      it('should accept zero values for attributes', () => {
        const result = Character.create({
          ...validCharacterParams,
          attrs: {
            vitality: 0,
            strength: 0,
            dexterity: 0,
            intelligence: 0,
          },
        });

        expect(isRight(result)).toBe(true);
      });

      it('should accept minimum valid name length', () => {
        const result = Character.create({
          ...validCharacterParams,
          name: 'ABC',
        });

        expect(isRight(result)).toBe(true);
      });

      it('should accept all valid vocations', () => {
        const vocations = ['knight', 'paladin', 'mage'];

        vocations.forEach((vocation) => {
          const result = Character.create({
            ...validCharacterParams,
            vocation,
          });

          expect(isRight(result)).toBe(true);

          if (isRight(result)) {
            expect(result.right.vocation).toBe(vocation);
          }
        });
      });
    });

    describe('integration with value objects', () => {
      it('should properly validate and store all value objects', () => {
        const result = Character.create({
          name: 'Gandalf',
          vocation: 'mage',
          attrs: {
            vitality: 5,
            strength: 3,
            dexterity: 7,
            intelligence: 15,
          },
        });

        expect(isRight(result)).toBe(true);

        if (isRight(result)) {
          const character = result.right;

          expect(character.name).toBe('Gandalf');
          expect(character.vocation).toBe('mage');
          expect(character.attrs).toEqual({
            vitality: 5,
            strength: 3,
            dexterity: 7,
            intelligence: 15,
          });
        }
      });
    });
  });
});
