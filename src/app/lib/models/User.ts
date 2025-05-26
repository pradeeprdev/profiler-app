import mongoose, { Schema, model, models, Document } from 'mongoose';

export interface IUser extends Document {
  username: string;
  name: string;
  email: string;
  phone: string;
  address?: string;
  experiences: IExperience[];
  skills: ISkill[];
  projects: IProject[];
}

export interface IExperience extends Document {
  _id: mongoose.Types.ObjectId;
  duration: string;
  title: string;
  organization: string;
  description: string;
}

export interface ISkill extends Document {
  _id: mongoose.Types.ObjectId;
  name: string;
  rating: number;
}

export interface IProject extends Document {
  _id: mongoose.Types.ObjectId;
  name: string;
  description: string;
  duration: string;
}

const ExperienceSchema = new Schema<IExperience>({
  duration: { type: String, required: true },
  title: { type: String, required: true },
  organization: { type: String, required: true },
  description: { type: String, required: true },
});

const SkillSchema = new Schema<ISkill>({
  name: { type: String, required: true },
  rating: { type: Number, required: true },
});

const ProjectSchema = new Schema<IProject>({
  name: { type: String, required: true },
  description: { type: String, required: true },
  duration: { type: String, required: true },
});

const UserSchema = new Schema<IUser>(
  {
    username: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    phone: { type: String },
    address: { type: String },
    experiences: { type: [ExperienceSchema], default: [] },
    skills: { type: [SkillSchema], default: [] },
    projects: { type: [ProjectSchema], default: [] },
  },
  {
    timestamps: true,
  }
);

const User = models.User || model<IUser>('User', UserSchema);
export default User;