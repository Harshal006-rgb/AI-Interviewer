import multer from "multer";


const storage = multer.memoryStorage();



const fileFilter = (req, file, cb) =>{
    if( file.mimetype == "application/pdf" ){
        cb(null, true)
    } else {
        cb(new Error("Only PDF files are allowed"), false); // Reject -> goes to errorHandler!
    }
    
}

const upload = multer({
    storage,
    limits:{ fileSize : 5*1024*1024}, // 5 mb
    fileFilter,
});


export default upload;