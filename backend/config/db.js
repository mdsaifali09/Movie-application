import mongoose from 'mongoose'

export const connectDB = async () => {
    await mongoose.connect('mongodb+srv://saifshaikh078678677_db_user:saif1234@cluster0.vzmwnv5.mongodb.net/Moviedb')
    .then(() => console.log('Db Connected'))
}