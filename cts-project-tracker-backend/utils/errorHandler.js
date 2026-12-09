export default function errorHandler(err, req, res, next) {
  console.error(err);

  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ message: "Request body is not valid JSON" });
  }

  if (err.name === "ValidationError") {
    const errors = Object.values(err.errors).map(
      (fieldError) => fieldError.message,
    );
    return res.status(400).json({ message: "Validation failed", errors });
  }

  /*
    if the id is not a valid ObjectId, Mongoose throws a CastError
  */
  if (err.name === "CastError") {
    return res.status(400).json({ message: "Invalid id" });
  }

  // 11000 is MongoDB's duplicate key error (username or email already taken)
  if (err.code === 11000) {
    /*
      keyPattern holds the field that was duplicated
    */
    const field = Object.keys(err.keyPattern || {})[0];

    if (field === "name") {
      //duplicate roster names
      return res
        .status(400)
        .json({ message: "A class with this name already exists" });
    }

    // anything else is a username or email
    return res
      .status(400)
      .json({ message: "Username or email already in use" });
  }

  res
    .status(500)
    .json({ message: "Something went wrong, please try again later" });
}
