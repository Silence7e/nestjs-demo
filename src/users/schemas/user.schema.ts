import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

/**
 * User Mongoose Schema
 *
 * This schema is used when DB_TYPE=mongodb
 * For TypeORM (SQLite/MySQL), use entities/user.entity.ts instead
 */
export type UserDocument = User & Document;

@Schema({ timestamps: true, collection: 'users' })
export class User {
  @Prop({ required: true, unique: true })
  username: string;

  @Prop({ required: true, unique: true })
  email: string;

  @Prop({ required: true, select: false })
  password: string;

  createdAt?: Date;
  updatedAt?: Date;
}

export const UserSchema = SchemaFactory.createForClass(User);

// Add index for better query performance
UserSchema.index({ username: 1 });
UserSchema.index({ email: 1 });
