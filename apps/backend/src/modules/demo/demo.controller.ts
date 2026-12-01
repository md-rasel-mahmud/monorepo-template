import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { AuthUser, IAuthUser } from "../../common";
import { DemoService } from "./demo.service";
import { CreateDemoDto } from "./dto/create-demo.dto";
import { UpdateDemoDto } from "./dto/update-demo.dto";

@ApiTags("Demo")
@ApiBearerAuth("jwt")
@Controller("demo")
export class DemoController {
  constructor(private readonly demoService: DemoService) {}

  @Post()
  @ApiOperation({ summary: "Create a demo item" })
  async create(
    @Body() createDemoDto: CreateDemoDto,
    @AuthUser() user: IAuthUser,
  ) {
    const data = await this.demoService.create(createDemoDto, user?._id);
    return { data, message: "Demo item created successfully" };
  }

  @Get()
  @ApiOperation({ summary: "List all demo items" })
  async findAll() {
    const data = await this.demoService.findAll();
    return { data, message: "Demo items fetched successfully" };
  }

  @Get(":id")
  @ApiOperation({ summary: "Get a demo item by ID" })
  async findOne(@Param("id") id: string) {
    const data = await this.demoService.findOne(id);
    return { data, message: "Demo item fetched successfully" };
  }

  @Patch(":id")
  @ApiOperation({ summary: "Update a demo item" })
  async update(
    @Param("id") id: string,
    @Body() updateDemoDto: UpdateDemoDto,
  ) {
    const data = await this.demoService.update(id, updateDemoDto);
    return { data, message: "Demo item updated successfully" };
  }

  @Delete(":id")
  @ApiOperation({ summary: "Delete a demo item" })
  async remove(@Param("id") id: string) {
    const data = await this.demoService.remove(id);
    return { data, message: "Demo item deleted successfully" };
  }
}
