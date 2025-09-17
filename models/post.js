const mongoose =require ("mongoose")

mongoose.connect("mongodb://127.0.0.1/miniproject")

const postSchema=mongoose.Schema({
  user:{
    type:mongoose.Schema.Types.ObjectId,
    ref:"user",
  },
  data:{
    type:Date,
    default:Date.now,

  },
  content:String,
  likes:[
    {type:mongoose.Schema.Types.ObjectId,
        ref:"user",
    }
  ]
})

module.exports=mongoose.model("post",postSchema)