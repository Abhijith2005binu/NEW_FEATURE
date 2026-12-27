import mongoose from 'mongoose'
import dotenv from 'dotenv'
import User from '../src/models/User.js'
import { TERMS_VERSION } from '../src/config/terms.js'

dotenv.config()

const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/spandan'

async function seed() {
  await mongoose.connect(mongoUri)
  console.log('Connected to MongoDB at', mongoUri)

  const users = [
    {
      name: 'Demo Teacher',
      email: 'teacher@spandan.local',
      password: 'Password123!',
      role: 'teacher',
      teacherApprovalStatus: 'approved',
      isAdmin: true,
      termsVersion: TERMS_VERSION,
      termsAcceptedAt: new Date()
    },
    {
      name: 'Demo Student',
      email: 'student@spandan.local',
      password: 'Password123!',
      role: 'student',
      teacherApprovalStatus: 'approved',
      termsVersion: TERMS_VERSION,
      termsAcceptedAt: new Date()
    }
  ]

  for (const u of users) {
    const existing = await User.findOne({ email: u.email })
    if (existing) {
      console.log(`User ${u.email} already exists`)
    } else {
      await User.create(u)
      console.log(`Created user ${u.email} (${u.role})`)
    }
  }

  await mongoose.disconnect()
  console.log('Seeding completed!')
}

seed().catch(err => {
  console.error(err)
  process.exit(1)
})

