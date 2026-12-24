export const notFound = (req,res,next) =>{
  res.status(404).json({success : false , message : "Route not Found"})
}


export const errorHandler = (err , req, res, next ) =>{
  
    // by default express sends -> 200 (ok) but here we should send 500 (server error)
    const statusCode = res.statusCode === 200 ? 500 : res.statusCode;

    res.status(statusCode).json({ success : false , message : err.message || "Something went wrong" });
    
}