import { OpenAI }  from "openai";
import { prompt } from "../model/user.prompt.js";
// import { Content } from "openai/resources/containers/files/content.mjs";
const openai = new OpenAI({
        baseURL: "https://openrouter.ai/api/v1",
        apiKey: process.env.OPEN_API_KEY
});

//

export const   sendPromt=async(req,res)=>{
    
    const {content}=req.body // req.body means frotend se aa rhi h 
    const userID=req.userID; 
    if(!content || content.trim()===""){ 
        return res.status(400).json({errors:"prompt content is required"});
        }
        try{
            //save user prompt 
             const userPrompt=await prompt.create({ 
                userID,
                role:"user",
                content 
             })
            
            //send prompt to openai
            const completion =await openai.chat.completions.create({ 
                messages:[{role:"user",content : content}], 
                model:"openai/gpt-4o",
                max_tokens:500
            });
            const aicontent = completion.choices[0].message.content; // ai answer de rha h  

            //save assitant prompt 
             const aimessage=await prompt.create({  // ai content databse me sote krre h  jo ki prompt ke karan ho rha h 
                userID,
                role:"assistant",
                content:aicontent // content me hm ai ka asnwer store krre h 
             })
             return res.status(200).json({reply:aicontent}) // ai ka asnwer return krre h 

        } catch (error){  // it is used for catch the error
             console.error("AI error:", error.message);
  const status = error.status || error.code || 500;
  res.status(status).json({
    error: status === 402
      ? "AI credits khatam ho gaye hain, thodi der baad try karo."
      : "Something went wrong",

        })
    }
}
