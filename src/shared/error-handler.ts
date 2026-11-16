import { type ErrorRequestHandler } from "express";
import { ZodError } from "zod";
import { NotFound } from "./not-found.js";

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof ZodError) {
    res.status(400).json({ message: "Invalid request" });
  } else if (error instanceof NotFound) {
    res.status(404).json({ message: error.message });
  } else if (error instanceof SyntaxError || error?.status === 413) {
    res
      .status(error?.status === 413 ? 413 : 400)
      .json({ message: "Invalid request" });
  } else {
    console.error(error);
    res.status(500).json({ message: "Internal server error" });
  }
};
