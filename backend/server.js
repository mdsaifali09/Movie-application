import express  from 'express'
import cors from 'cors'
import 'dotenv/config'
import { connectDB } from './config/db.js';
import userRouter from './routes/userRouter.js';
import movieRouter from './routes/movieRouter.js';
import path from 'path';
import bookingRouter from './routes/bookingRouter.js';

const app = express();
const port = 5000;

//MIDDLEWARE
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true}))

// DATA BASE
connectDB();


// ROUTES
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));
app.use('/api/auth', userRouter)
app.use('/api/movies', movieRouter);
app.use('/api/bookings', bookingRouter);



app.get('/', (req, res) => {
    res.send('API Working');
})

app.listen(port, (req, res) => {
    console.log(`Server Start:${port}`)

})