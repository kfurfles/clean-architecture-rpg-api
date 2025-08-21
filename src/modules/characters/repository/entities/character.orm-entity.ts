import { Character } from 'src/modules/characters/domain/entities/character.entity';
import { Entity, Column, PrimaryColumn, DeleteDateColumn } from 'typeorm';
import { isRight } from 'fp-ts/Either';

@Entity('characters')
export class CharacterOrmSQLiteEntity {
  @PrimaryColumn('uuid')
  id: string;

  @Column('varchar', { length: 255 })
  name: string;

  @Column('varchar', { length: 50 })
  vocation: string;

  @Column('integer')
  vitality: number;

  @Column('integer')
  strength: number;

  @Column('integer')
  dexterity: number;

  @Column('integer')
  intelligence: number;

  @Column('varchar', { length: 20, default: 'active' })
  status: string;

  @Column('datetime', { default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @Column('datetime', { default: () => 'CURRENT_TIMESTAMP' })
  updatedAt: Date;

  @DeleteDateColumn()
  deletedAt?: Date;

  public toEntity(): Character {
    const createResult = Character.create(
      {
        name: this.name,
        vocation: this.vocation,
        attrs: {
          vitality: this.vitality,
          strength: this.strength,
          dexterity: this.dexterity,
          intelligence: this.intelligence,
        },
        status: this.status,
      },
      this.id,
    );

    if (isRight(createResult)) {
      return createResult.right;
    }

    throw new Error(`Invalid character data: ${createResult.left.join(', ')}`);
  }
}
