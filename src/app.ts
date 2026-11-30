import express, { type Application } from "express";

const app: Application = express();

const port = process.env.PORT || 5000;

app.listen(port, () => {
  console.log(`Server running is on port: ${port}`);
});

// export default app;
