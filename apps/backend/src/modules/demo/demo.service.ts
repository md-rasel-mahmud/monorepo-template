import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model, Types } from "mongoose";
import { collectionsName } from "../../constant";
import { CreateDemoDto } from "./dto/create-demo.dto";
import { UpdateDemoDto } from "./dto/update-demo.dto";
import { Demo } from "./schema/demo.schema";

@Injectable()
export class DemoService {
  constructor(
    @InjectModel(collectionsName.demo)
    private readonly demoModel: Model<Demo>,
  ) {}

  async create(createDemoDto: CreateDemoDto, userId?: Types.ObjectId) {
    const item = new this.demoModel({
      ...createDemoDto,
      createdBy: userId,
    });
    return item.save();
  }

  async findAll() {
    return this.demoModel.find().sort({ createdAt: -1 }).lean();
  }

  async findOne(id: string) {
    const item = await this.demoModel.findById(id).lean();
    if (!item) {
      throw new NotFoundException("Demo item not found");
    }
    return item;
  }

  async update(id: string, updateDemoDto: UpdateDemoDto) {
    const item = await this.demoModel
      .findByIdAndUpdate(id, updateDemoDto, { new: true })
      .lean();
    if (!item) {
      throw new NotFoundException("Demo item not found");
    }
    return item;
  }

  async remove(id: string) {
    const item = await this.demoModel.findByIdAndDelete(id).lean();
    if (!item) {
      throw new NotFoundException("Demo item not found");
    }
    return item;
  }
}
