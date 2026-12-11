const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const userModel = require('../models/userSchema');

const Register = async (req, res) => {
  try {
    const { password, ...rest } = req.body;
    const hashed = await bcrypt.hash(password, 10);
    await userModel.create({ ...rest, password: hashed });
    res.status(201).send({ message: "User Created Succesfully" });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).send({ message: "That email is already registered. Try logging in." });
    }
    res.status(400).send({ message: err.message });
  }
}

const Login = async (req,res)=>{
    let userCred= req.body;
    try{
        let data = await userModel.findOne({email:userCred.email})
        if(!data){
            res.send({"message":"User Not Found"})
        }
        else{
            bcrypt.compare(userCred.password, data.password, (err, success) => {
                if(success){
                    jwt.sign({id:data._id,role:data.role,email:data.email},process.env.secret_Key,(err,token)=>{
                        if(token){
                            res.send({"message":"User Login Success",
                                "Token":token
                            })
                        }
                        else{
                            res.send({"message":"Token not Generated"})
                        }
                    })
                }
                else{
                    res.send({"message":"Incorrect Password"})
                }
            })
        }
    }
    catch(err){
        console.log(err)
    }
}

module.exports = {Login, Register};