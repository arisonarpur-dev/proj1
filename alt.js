const express = require("express");
const app = express();
const usermodel = require("./models/user");
const postmodel = require("./models/post");
const cookieparser = require("cookie-parser");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

app.set("view engine", "ejs");
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieparser());

app.get("/", (req, res) => {
    res.render("index");
});
app.get("/login", (req, res) => {
    res.render("login");
});
app.get("/profile",isloggedin,async(req,res)=>{
    //now we want to get the user
    //we have to take the user credentials from req.user body we have created otherwise the email will be undefined
    //we have set req.user in the middleware
    let user= await usermodel.findOne({email:req.user.email});
    console.log(user);
    //we are getting the data thorugh the token
    res.render("profile",{user});
}

)
//making some posts

app.post("/post",isloggedin,async(req,res)=>{
     let user= await usermodel.findOne({email:req.user.email});
     let {content}=req.body;
     let post=await postmodel.create({
        user: user_.id,
        content,


     });
     user.post.push(post._id);

    });

app.post("/login", async (req, res) => {
    let { email, password } = req.body;
    let user = await usermodel.findOne({ email })
    if (!user) {
        res.status(500).send("something wentt wrong !");
    }
    //checking the credentials
    //when we got to knwo that the user exusts now we are checking wheteh the password is correct or not
    bcrypt.compare(password, user.password, (err, result) => {
        if (result) {
            const token = jwt.sign({ email: user.email, userid: user._id }, "shhhh");
            res.cookie("token", token, { httpOnly: true });
            res.status(500).redirect("/profile");
            
        }
        else res.redirect("/login");


    })
})


app.post("/register", async (req, res) => {
    try {
        const { email, password, username, name, age } = req.body;

        // 1️⃣ Check if user already exists
        let existingUser = await usermodel.findOne({ email });
        if (existingUser) return res.status(400).send("User already registered");

        // 2️⃣ Hash the password
        const salt = await bcrypt.genSalt(10);
        const hash = await bcrypt.hash(password, salt);

        // 3️⃣ Create new user
        const newUser = await usermodel.create({
            username,
            email,
            age,
            name,
            password: hash
        });

        // 4️⃣ Generate JWT token using the new user's _id
        const token = jwt.sign({ email: newUser.email, userid: newUser._id }, "shhhh");
        res.cookie("token", token, { httpOnly: true });

        // 5️⃣ Send success response
        res.send("Registered successfully");

    } catch (err) {
        res.status(500).send({ success: false, message: err.message });
    }
});
app.get("/logout", (req, res) => {
    //use of  clearcookie
    res.clearCookie("token");
    res.redirect("/login");
});
function isloggedin(req, res, next) {
 const token=req.cookies.token;
 //if no token
 if (!token){
    return res.redirect("/login");
 }
 try{
    //verify token
    const data=jwt.verify(token ,"shhhh")
    req.user=data;
    next();
 }catch(err){
    //invalid expired token==clear it and redirect it
    res.clearCookie("token");
    req.redirect("/login");
 }

}
app.listen(3000, () => console.log("Server running on port 3000"));
