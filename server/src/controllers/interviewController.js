import { PDFParse } from 'pdf-parse'
import Interview from '../models/Interview.js'
import { generateQuestions } from '../services/openrouterService.js'

export const createInterview = async (req, res , next) => {
    try{
        const {role,mode,experience} = req.body;

        if(!role) {
            return res.status(400).json({message:"Please provide a role"})
        }

        if(!req.file){
            return res.status(400).json({message:"Resume PDF is required"});
        }

        // pdf-parse v2 LoadParameters: pass `data` (binary Buffer from multer) instead of `url`
        const parser = new PDFParse({ data:req.file.buffer});
        const pdfResult = await parser.getText();
        const resumeText = pdfResult.text?.trim();

        const questions = await generateQuestions({role,mode,resumeText});

        if(!questions) {
            return res.status(500).json({
                success:false,
                message:"Failed to generate questions",
            })
        }

        const formattedQuestions  = questions.map((q)=>{
            return { question : q };
        })

        const interview = await Interview.create({
            user : req.user._id,
            role,
            mode,
            experience,
            resumeText,
            questions : formattedQuestions ,
        })


        res.status(201).json(interview);
    }
    catch(err){
        next(err);
    }
    
}