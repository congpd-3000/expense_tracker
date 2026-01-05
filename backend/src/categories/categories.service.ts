import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category } from './entities/category.entity';
import { CreateCategoryDto } from './dto/create-category.dto';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
  ) {}

  // T049: Get all categories (predefined + custom)
  async findAll(): Promise<Category[]> {
    return this.categoryRepository.find({
      order: {
        isPredefined: 'DESC', // Predefined first
        name: 'ASC', // Then alphabetically
      },
    });
  }

  // T053: Create custom category with duplicate check
  async create(createCategoryDto: CreateCategoryDto): Promise<Category> {
    const { name } = createCategoryDto;

    // Check for duplicate name (case-insensitive)
    const existingCategory = await this.categoryRepository
      .createQueryBuilder('category')
      .where('LOWER(category.name) = LOWER(:name)', { name })
      .getOne();

    if (existingCategory) {
      throw new BadRequestException(
        `Category with name "${name}" already exists`,
      );
    }

    const category = this.categoryRepository.create({
      name,
      isPredefined: false, // Custom categories are not predefined
    });

    return this.categoryRepository.save(category);
  }

  // Helper method to find category by ID
  async findOne(id: string): Promise<Category> {
    const category = await this.categoryRepository.findOne({
      where: { id },
    });

    if (!category) {
      throw new NotFoundException(`Category with ID ${id} not found`);
    }

    return category;
  }
}
