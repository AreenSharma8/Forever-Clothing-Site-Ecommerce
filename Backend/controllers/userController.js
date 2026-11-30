import userModel from "../models/userModel.js";
import validator from "validator";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const createToken = (id) => {
    return jwt.sign({id},process.env.JWT_SECRET)
}

// Route for user login
const loginUser = async (req,res) => {

    try {
        
        const {email,password} = req.body;

        // Checking if the user exists
        const user = await userModel.findOne({email});
        
        if(!user) {
            return res.json({success:false, message:"User doesn't exist."})
        }

        const isMatch = await bcrypt.compare(password,user.password);

        if(isMatch){
            const token = createToken(user._id)
            res.json({success:true, token})
        }

        else {
            res.json({success:false, message:"invalid username or password"})
        }

    } catch (error) {
        console.log(error);
        res.json({success:false,message:error.message});
    }

}

//Route for user registration
const registerUser = async (req,res) => {
    try {
        
        const {name,email,password} = req.body;

        // Checking if the user already exists
        const exist = await userModel.findOne({email});
        if(exist){
            return res.json({success : false,message : "User already exists"});
        }

        // Validating the email and password
        if(!validator.isEmail(email)) {
            return res.json({success : false,message : "Invalid email"});            
        }

        if(password.length < 8) {
            return res.json({success : false,message : "Password must be atleast 8 characters long"});            
        }

        // hashing the password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password,salt);

        const newUser = new userModel({
            name,
            email,
            password : hashedPassword
        })

        const user = await newUser.save();

        const token = createToken(user._id);
        res.json({success : true,token});

    } catch (error) {
        console.log(error);
        res.json({success:false,message:error.message});
    }
}

//Route for Admin Login
const adminlogin = async (req,res) => {
    try {
        
        const {email,password} = req.body;

        if(email === process.env.ADMIN_EMAIL && password === process.env.ADMIN_PASSWORD){
            const token = jwt.sign(email+password,process.env.JWT_SECRET);
            res.json({success:true,token});
        }
        else{
            res.json({success:false,message:"Invalid email or password"});
        }

    } catch (error) {
        console.log(error);
        res.json({success:false,message:error.message});
    }
}

// Address management routes
const addAddress = async (req, res) => {
    try {
        const { name, mobile, street, city, state, pincode, isDefault } = req.body;
        const userId = req.user.id;
        const user = await userModel.findById(userId);
        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        if (!user.addresses) {
            user.addresses = [];
        }

        if (user.addresses.length >= 10) {
            return res.status(400).json({ success: false, message: "Maximum 10 addresses allowed" });
        }

        // If this is set as default, remove default from others
        if (isDefault) {
            user.addresses.forEach(addr => addr.isDefault = false);
        }

        const newAddress = {
            name,
            mobile,
            street,
            city,
            state,
            pincode,
            isDefault: isDefault || user.addresses.length === 0 // First address is default
        };

        user.addresses.push(newAddress);
        await user.save();

        res.json({ success: true, message: "Address added successfully", addresses: user.addresses });

    } catch (error) {
        console.log(error);
        res.status(500).json({ success: false, message: error.message });
    }
};

const getAddresses = async (req, res) => {
    try {
        const { userId } = req.user; // From auth middleware

        const user = await userModel.findById(userId);
        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        res.json({ success: true, addresses: user.addresses || [] });

    } catch (error) {
        console.log(error);
        res.status(500).json({ success: false, message: error.message });
    }
};

const updateAddress = async (req, res) => {
    try {
        const { userId, addressId } = req.params;
        const { name, mobile, street, city, state, pincode, isDefault } = req.body;

        const user = await userModel.findById(userId);
        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        const address = user.addresses.id(addressId);
        if (!address) {
            return res.status(404).json({ success: false, message: "Address not found" });
        }

        // If this is set as default, remove default from others
        if (isDefault) {
            user.addresses.forEach(addr => addr.isDefault = false);
        }

        address.name = name;
        address.mobile = mobile;
        address.street = street;
        address.city = city;
        address.state = state;
        address.pincode = pincode;
        address.isDefault = isDefault;

        await user.save();

        res.json({ success: true, message: "Address updated successfully", addresses: user.addresses });

    } catch (error) {
        console.log(error);
        res.status(500).json({ success: false, message: error.message });
    }
};

const deleteAddress = async (req, res) => {
    try {
        const { userId, addressId } = req.params;

        const user = await userModel.findById(userId);
        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        const addressIndex = user.addresses.findIndex(addr => addr._id.toString() === addressId);
        if (addressIndex === -1) {
            return res.status(404).json({ success: false, message: "Address not found" });
        }

        user.addresses.splice(addressIndex, 1);
        await user.save();

        res.json({ success: true, message: "Address deleted successfully", addresses: user.addresses });

    } catch (error) {
        console.log(error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// Update user profile
const updateProfile = async (req, res) => {
    try {
        const { name, email, mobile } = req.body;
        const userId = req.user.userId; // From auth middleware

        const user = await userModel.findById(userId);
        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        // Check if email is being changed and if it already exists
        if (email !== user.email) {
            const emailExists = await userModel.findOne({ email });
            if (emailExists) {
                return res.status(400).json({ success: false, message: "Email already in use" });
            }
        }

        user.name = name;
        user.email = email;
        user.mobile = mobile;

        await user.save();

        res.json({ 
            success: true, 
            message: "Profile updated successfully",
            user: {
                name: user.name,
                email: user.email,
                mobile: user.mobile
            }
        });

    } catch (error) {
        console.log(error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// Update password
const updatePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;
        const userId = req.user.userId; // From auth middleware

        const user = await userModel.findById(userId);
        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        // Verify current password
        const isMatch = await bcrypt.compare(currentPassword, user.password);
        if (!isMatch) {
            return res.status(400).json({ success: false, message: "Current password is incorrect" });
        }

        // Hash new password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(newPassword, salt);
        user.password = hashedPassword;

        await user.save();

        res.json({ success: true, message: "Password updated successfully" });

    } catch (error) {
        console.log(error);
        res.status(500).json({ success: false, message: error.message });
    }
};

export {
    loginUser,
    registerUser,
    adminlogin,
    addAddress,
    getAddresses,
    updateAddress,
    deleteAddress,
    updateProfile,
    updatePassword
}