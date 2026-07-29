
import mongoose from "mongoose";
import bcrypt from 'bcrypt'

const userSchema = new mongoose.Schema({

     fullName:{
        type:String,
        required:true,
        trim:true,
        minlength:3,
        maxlength:30,
      },
     email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
            match: [/^\S+@\S+\.\S+$/, "Invalid email"],
        },

        password: {
            type: String,
            required: true,
            minlength: 6,
            select: false,
        },

        role: {
            type: String,
            enum: ["admin", "member"],
            default: "member",
        },



},{ timestamps: true, }

)

userSchema.pre("save", async function () {
  if ((this.isModified("password") || this.isNew) && this.password) {
    this.password = await bcrypt.hash(this.password, 10);
  }
});

userSchema.methods.comparePassword = async function (password) {

    return await bcrypt.compare(password, this.password)
    
}


export const UserModel = mongoose.model("User", userSchema);

