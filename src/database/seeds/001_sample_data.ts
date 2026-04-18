import { Knex } from 'knex';
import bcrypt from 'bcrypt';

export async function seed(knex: Knex): Promise<void> {
  // Clean in reverse FK order
  await knex('placement_statuses').del();
  await knex('student_skills').del();
  await knex('student_profiles').del();
  await knex('teacher_profiles').del();
  await knex('recruiter_companies').del();

  // Seed a base admin user if not exists
  let adminUser = await knex('users').where({ email: 'admin@system.com' }).first();
  if (!adminUser) {
    const hash = await bcrypt.hash('Admin@123', 12);
    [adminUser] = await knex('users').insert({
      role: 'Admin', email: 'admin@system.com', password_hash: hash,
      name: 'System Admin', phone: '0000000000',
    }).returning('*');
  }

  // Recruiter companies
  const [tcs, infosys, wipro] = await knex('recruiter_companies').insert([
    {
      created_by: adminUser.id, company_name: 'TCS', industry: 'Technology',
      website: 'tcs.com', email: 'hr@tcs.com', headquarters: 'Mumbai, India',
      size: '500000+', founded_year: 1968, open_roles: 120,
      avg_salary_lpa: 7.5, tech_stack: ['Java', 'Python', 'AWS'],
      benefits: ['Health Insurance', 'Remote Work', 'Learning Budget'],
      status: 'active', is_verified: true,
    },
    {
      created_by: adminUser.id, company_name: 'Infosys', industry: 'Technology',
      website: 'infosys.com', email: 'hr@infosys.com', headquarters: 'Bengaluru, India',
      size: '300000+', founded_year: 1981, open_roles: 85,
      avg_salary_lpa: 6.8, tech_stack: ['React', 'Node.js', 'PostgreSQL'],
      benefits: ['Health Insurance', '401(k)', 'Gym Membership'],
      status: 'active', is_verified: true,
    },
    {
      created_by: adminUser.id, company_name: 'Wipro', industry: 'Technology',
      website: 'wipro.com', email: 'hr@wipro.com', headquarters: 'Bengaluru, India',
      size: '200000+', founded_year: 1945, open_roles: 60,
      avg_salary_lpa: 6.5, tech_stack: ['Docker', 'Kubernetes', 'AWS'],
      benefits: ['Health Insurance', 'Stock Options'],
      status: 'active', is_verified: true,
    },
  ]).returning('*');

  // Teacher profiles
  await knex('teacher_profiles').insert([
    {
      user_id: adminUser.id, full_name: 'Dr. Ramesh Kumar', email: 'ramesh@college.edu',
      employee_id: 'TCH001', department: 'Computer Science', designation: 'Professor',
      institution: 'PSG College of Technology', experience_years: 15,
      subjects: ['Data Structures', 'Algorithms'], expertise_areas: ['AI', 'Machine Learning'],
      status: 'active',
    },
    {
      user_id: adminUser.id, full_name: 'Prof. Anitha Raj', email: 'anitha@college.edu',
      employee_id: 'TCH002', department: 'Information Technology', designation: 'Associate Professor',
      institution: 'PSG College of Technology', experience_years: 10,
      subjects: ['Web Development', 'Database Systems'], expertise_areas: ['Full Stack', 'Cloud'],
      status: 'active',
    },
  ]);

  // Student profiles
  const [s1, s2, s3] = await knex('student_profiles').insert([
    {
      user_id: adminUser.id, full_name: 'Arjun Sharma', email: 'arjun@student.edu',
      phone: '9876543210', college_name: 'PSG College of Technology',
      degree: 'B.E.', department: 'Computer Science', current_year: 'Graduated',
      cgpa: 9.1, year_of_completion: 2024, arrears: 0,
      marks_10: 92, scholarship_10: 'Merit Scholarship', year_10: 2018,
      marks_12: 88, scholarship_12: 'State Board Scholarship', year_12: 2020,
      status: 'graduated', is_placed: true, placed_company_id: tcs.id,
    },
    {
      user_id: adminUser.id, full_name: 'Priya Nair', email: 'priya@student.edu',
      phone: '9876543211', college_name: 'PSG College of Technology',
      degree: 'B.E.', department: 'Information Technology', current_year: '4th Year',
      cgpa: 8.4, year_of_completion: 2025, arrears: 1,
      marks_10: 85, year_10: 2019,
      marks_12: 82, year_12: 2021,
      status: 'active', is_placed: false,
    },
    {
      user_id: adminUser.id, full_name: 'Karthik Rajan', email: 'karthik@student.edu',
      phone: '9876543212', college_name: 'PSG College of Technology',
      degree: 'B.E.', department: 'Electronics', current_year: '4th Year',
      cgpa: 7.6, year_of_completion: 2025, arrears: 3,
      marks_10: 78, year_10: 2019,
      marks_12: 75, year_12: 2021,
      status: 'active', is_placed: false,
    },
  ]).returning('*');

  // Student skills
  await knex('student_skills').insert([
    { student_id: s1.id, skill_name: 'React', proficiency: 'L4' },
    { student_id: s1.id, skill_name: 'Node.js', proficiency: 'L4' },
    { student_id: s1.id, skill_name: 'Python', proficiency: 'L3' },
    { student_id: s2.id, skill_name: 'Java', proficiency: 'L3' },
    { student_id: s2.id, skill_name: 'PostgreSQL', proficiency: 'L3' },
    { student_id: s3.id, skill_name: 'Python', proficiency: 'L2' },
    { student_id: s3.id, skill_name: 'AWS', proficiency: 'L2' },
  ]);

  // Placement statuses
  await knex('placement_statuses').insert([
    { student_id: s1.id, company_id: tcs.id, status: 'offer_accepted', offered_ctc_lpa: 7.5, role_offered: 'Software Engineer', offer_date: '2024-03-15', joining_date: '2024-07-01' },
    { student_id: s2.id, company_id: infosys.id, status: 'technical_round', role_offered: 'Systems Engineer' },
    { student_id: s2.id, company_id: wipro.id, status: 'shortlisted', role_offered: 'Developer' },
    { student_id: s3.id, company_id: tcs.id, status: 'aptitude_test', role_offered: 'Associate' },
  ]);

  console.log('✅ Seed data inserted successfully');
}
