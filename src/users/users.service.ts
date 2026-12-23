import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { hash } from 'bcryptjs';
import { Model } from 'mongoose';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { User, UserDocument } from './schemas/user.schema';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private userModel: Model<UserDocument>) {}

  async create(dto: CreateUserDto) {
    try {
      const created = await this.userModel.create({
        ...dto,
        password: await hash(dto.password, 10),
      });
      return this.findOne(created.id);
    } catch (error) {
      this.handleError(error);
    }
  }

  findAll() {
    return this.userModel.find().exec();
  }

  async findOne(id: string) {
    const user = await this.userModel.findById(id).exec();
    if (!user) throw new NotFoundException('Usuário não encontrado');
    return user;
  }

  async update(id: string, dto: UpdateUserDto) {
    const data = { ...dto };
    if (dto.password) data.password = await hash(dto.password, 10);
    try {
      const user = await this.userModel
        .findByIdAndUpdate(id, data, { returnDocument: 'after', runValidators: true })
        .exec();
      if (!user) throw new NotFoundException('Usuário não encontrado');
      return user;
    } catch (error) {
      this.handleError(error);
    }
  }

  private handleError(error: unknown): never {
    if ((error as { code?: number }).code === 11000) {
      throw new ConflictException('E-mail já cadastrado');
    }
    throw error;
  }
}
