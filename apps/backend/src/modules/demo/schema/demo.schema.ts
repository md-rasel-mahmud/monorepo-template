import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Document, Types } from "mongoose";
import { ActiveInactiveStatus } from "../../../constant/enums/status.enum";
import { collectionsName } from "../../../constant";

@Schema({ versionKey: false, timestamps: true })
export class Demo extends Document {
  @Prop({ type: String, required: true, trim: true })
  title: string;

  @Prop({ type: String, required: false, trim: true })
  description?: string;

  @Prop({
    type: String,
    enum: Object.values(ActiveInactiveStatus),
    default: ActiveInactiveStatus.ACTIVE,
  })
  status: ActiveInactiveStatus;

  @Prop({ type: Types.ObjectId, ref: collectionsName.user, required: false })
  createdBy?: Types.ObjectId;
}

export const DemoSchema = SchemaFactory.createForClass(Demo);
