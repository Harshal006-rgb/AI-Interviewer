import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";


const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: "7d" });
};



export const registerUser = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "Email already registered" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hashedPassword });

    res.status(201).json({
      user: { _id: user._id, name: user.name, email: user.email },
      token: generateToken(user._id),
    });
  } catch (error) {
    next(error);
  }
};

export const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({  message: "Email and password are required" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({  message: "Invalid email or password" });
    }

    if(!user.password){
      return res.status(400).json({
        message: "This account uses Google Sign-In. Please continue with Google.",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({  message: "Invalid email or password" });
    }

    res.json({
      user: { _id: user._id, name: user.name, email: user.email },
      token: generateToken(user._id),
    });
  } catch (error) {
    next(error);
  }
};

export const googleAuth = async(req,res,next) =>{
  try {
    const {name , email} = req.body;

    if(!name||!email) {
      return res.status(400).json({message: "Name and Email are required"});
    }

    let user = await User.findOne({email});

    if(!user){
      user = await User.create({name,email});
      console.log("New User Created Via Google Id");
      
    }

    res.json({
      user : {_id:user._id, name:user.name, email:user.email},
      token: generateToken(user._id)
    });

    console.log("Google Login successfull ");
    

  }
  catch(err){
    next(err);
  }
};



export const getMe = (req, res) => {
  res.json({ user: req.user });
};






// 200 → OK (Sab sahi, data mil gaya)
// 201 → Created (Nayi cheez DB mein save hui, jaise naya User register hua)
// 400 → Bad Request (User ne galat/adhura data bheja)
// 401 → Unauthorized (Token missing/invalid hai, ya password galat hai)
// 404 → Not Found (Route ya data mila hi nahi)
// 500 → Server Error (Server ya Database mein kuch crash hua)