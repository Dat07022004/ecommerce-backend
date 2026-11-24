import { Category } from 'src/app/category/entities/category.entity';
import { BaseUuidEntity } from 'src/config/database/base-uuid.entity';
import {
  decimalColumnTransformer,
  demicalColumn,
  nullableDemicalColumn,
} from 'src/shared/utils/demical-column-transformer';
import {
  Column,
  DeleteDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
} from 'typeorm';

@Index('idx_product_featured', ['isFeatured'], {
  where: '"is_featured" = true AND "is_active" = true AND "deleted_at" IS NULL',
})
@Entity()
export class Product extends BaseUuidEntity {
  @Index()
  @Column({ type: 'uuid' })
  categoryId: string;

  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'text', nullable: true })
  shortDescription: string | null;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ type: 'varchar', length: 255, unique: true })
  slug: string;

  @Column(demicalColumn)
  price: number;

  @Column(nullableDemicalColumn)
  comparePrice: number | null;

  @Column({ default: 0 })
  stockQuantity: number;

  @Column({ unique: true })
  sku: string;

  @Column({ default: true })
  isActive: boolean;

  @Column({ default: false })
  isFeatured: boolean;

  @Column({ default: true })
  hasVariant: boolean;

  @Column({ default: 0 })
  viewCount: number;

  @Column({
    type: 'decimal',
    precision: 3,
    scale: 2,
    default: 0,
    transformer: decimalColumnTransformer,
  })
  ratingAverage: number;

  @Column({ default: 0 })
  reviewCount: number;

  @Column(nullableDemicalColumn)
  weight: number | null;

  @DeleteDateColumn({ type: 'timestamptz', nullable: true })
  deletedAt: Date | null;

  // Relations
  @ManyToOne(() => Category)
  @JoinColumn({ name: 'category_id' })
  category: Category;
}
