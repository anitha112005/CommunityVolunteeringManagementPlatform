import { addValidRegistrationNumber } from '../utils/registrationValidator.js'

/**
 * Seed script to add valid test registration numbers
 * Run this to populate the valid registration numbers database
 */

const testRegistrationNumbers = [
  // 2023 batch
  '231FA04534',
  '231FA04535',
  '231FA04536',
  '231FA04537',
  '231FA04538',
  '231FA04539',
  '231FA04540',
  '231FA04C32',
  '231CS12345',
  '231EC67890',
  '231ME11223',
  
  // 2022 batch
  '221FA04001',
  '221FA04002',
  '221FA04003',
  '221CS22334',
  '221EC44556',
  
  // 2021 batch
  '211FA04100',
  '211FA04101',
  '211FA04102',
  '211CS55667',
  '211EC77889',
  
  // 2020 batch
  '201FA03999',
  '201FA03998',
  '201CS99887',
]

console.log('🌱 Seeding valid registration numbers...')

testRegistrationNumbers.forEach(regNum => {
  addValidRegistrationNumber(regNum)
  console.log(`   ✓ Added: ${regNum}`)
})

console.log(`\n✅ Successfully added ${testRegistrationNumbers.length} registration numbers`)
console.log('📝 These students can now create volunteer accounts\n')

export { testRegistrationNumbers }
