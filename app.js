const express=require("express");
const app=express();
const usermodel=require("./models/user");
const postmodel=require("./models/post");
const cookieparser=require("cookie-parser");
const bcrypt =require("bcrypt");
const jwt=require("jsonwebtoken");
app.set("view engine","ejs")
app.use(express.json());
app.use(express.urlencoded({extended:true}))

app.get("/",(req,res)=>{
    res.render("index");
});
app.post("/register",async(req,res)=>{
    let{email,password,username,name,age}=req.body;
    let user= await usermodel.findOne({email})
    if (user) return res.status(500).send("user already registered");

    bcrypt.genSalt(10,(err,salt)=>{
        bcrypt.hash(password,salt,(err,hash)=>{
            usermodel.create({
                username,
                email,
                age,
                name,
                password:hash,
            });
            let token=jwt.sign({email:email,userid:user._id},"shhhh");
            res.cookie("token",token);
            res.send("registred");

            
        })
    })

    
});

app.listen(3000);