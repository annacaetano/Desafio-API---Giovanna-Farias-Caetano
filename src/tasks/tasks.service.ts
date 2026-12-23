import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, PopulateOptions, Types, UpdateQuery } from 'mongoose';
import { UsersService } from '../users/users.service';
import { AddParticipantsDto } from './dto/add-participants.dto';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskProgressDto } from './dto/update-task-progress.dto';
import { UpdateTaskStatusDto } from './dto/update-task-status.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { Task, TaskDocument } from './schemas/task.schema';

const POPULATE: PopulateOptions[] = [
  { path: 'createdBy', select: 'name email role photoUrl' },
  { path: 'participants', select: 'name email role photoUrl' },
];

@Injectable()
export class TasksService {
  constructor(
    @InjectModel(Task.name) private taskModel: Model<TaskDocument>,
    private readonly usersService: UsersService,
  ) {}

  async create(dto: CreateTaskDto) {
    this.assertDates(dto.startDate, dto.endDate);
    const participants = [
      ...new Set([dto.createdBy, ...(dto.participants ?? [])]),
    ];
    await this.assertUsersExist(participants);
    const task = await this.taskModel.create({ ...dto, participants });
    return this.findOne(task.id);
  }

  findAll() {
    return this.taskModel
      .find()
      .populate(POPULATE)
      .sort({ createdAt: -1 })
      .exec();
  }

  async findOne(id: string) {
    const task = await this.taskModel
      .findById(id)
      .populate(POPULATE)
      .exec();
    if (!task) throw new NotFoundException('Tarefa não encontrada');
    return task;
  }

  async update(id: string, dto: UpdateTaskDto) {
    const current = await this.taskModel.findById(id).exec();
    if (!current) throw new NotFoundException('Tarefa não encontrada');
    this.assertDates(
      dto.startDate ?? current.startDate,
      dto.endDate ?? current.endDate,
    );
    return this.updateAndPopulate(id, dto);
  }

  async remove(id: string) {
    const task = await this.taskModel.findByIdAndDelete(id).exec();
    if (!task) throw new NotFoundException('Tarefa não encontrada');
  }

  updateStatus(id: string, dto: UpdateTaskStatusDto) {
    return this.updateAndPopulate(id, { status: dto.status });
  }

  updateProgress(id: string, dto: UpdateTaskProgressDto) {
    return this.updateAndPopulate(id, { progress: dto.progress });
  }

  async addParticipants(id: string, dto: AddParticipantsDto) {
    await this.assertUsersExist(dto.participants);
    const ids = dto.participants.map((p) => new Types.ObjectId(p));
    return this.updateAndPopulate(id, {
      $addToSet: { participants: { $each: ids } },
    });
  }

  private async updateAndPopulate(id: string, update: UpdateQuery<TaskDocument>) {
    const task = await this.taskModel
      .findByIdAndUpdate(id, update, {
        returnDocument: 'after',
        runValidators: true,
      })
      .populate(POPULATE)
      .exec();
    if (!task) throw new NotFoundException('Tarefa não encontrada');
    return task;
  }

  private async assertUsersExist(ids: string[]) {
    await Promise.all(ids.map((id) => this.usersService.findOne(id)));
  }

  private assertDates(start?: string | Date, end?: string | Date) {
    if (start && end && new Date(end) < new Date(start)) {
      throw new BadRequestException(
        'A data de término não pode ser anterior à data de início',
      );
    }
  }
}
