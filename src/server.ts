import express from 'express';
import cors from 'cors';
import { routes } from './routes';
import { errorHandling } from './middlewares/error-handling';

const port = 3333;
const app = express();
app.use(cors());
app.use(express.json());
app.use(routes);

app.get('/', (req, res) => {
  res.send('HelpDesk API');
});

app.use(errorHandling);

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
