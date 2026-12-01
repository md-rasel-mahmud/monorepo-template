import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { collectionsName } from "../../constant";
import { DemoController } from "./demo.controller";
import { DemoService } from "./demo.service";
import { DemoSchema } from "./schema/demo.schema";

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: collectionsName.demo, schema: DemoSchema },
    ]),
  ],
  controllers: [DemoController],
  providers: [DemoService],
  exports: [DemoService, MongooseModule],
})
export class DemoModule {}
