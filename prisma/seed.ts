import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// --- DATA START ---

const skills = [
  // Programming Languages
  { id: 'skill-1', name: 'JavaScript', category: 'Programming Languages' },
  { id: 'skill-2', name: 'TypeScript', category: 'Programming Languages' },
  { id: 'skill-3', name: 'Python', category: 'Programming Languages' },
  { id: 'skill-4', name: 'Java', category: 'Programming Languages' },
  { id: 'skill-5', name: 'C#', category: 'Programming Languages' },
  { id: 'skill-6', name: 'Go', category: 'Programming Languages' },
  { id: 'skill-7', name: 'Rust', category: 'Programming Languages' },
  { id: 'skill-8', name: 'C++', category: 'Programming Languages' },
  { id: 'skill-9', name: 'PHP', category: 'Programming Languages' },
  { id: 'skill-10', name: 'Ruby', category: 'Programming Languages' },
  { id: 'skill-11', name: 'Kotlin', category: 'Programming Languages' },
  { id: 'skill-12', name: 'Swift', category: 'Programming Languages' },

  // Cloud & DevOps
  { id: 'skill-13', name: 'Amazon Web Services (AWS)', category: 'Cloud & DevOps' },
  { id: 'skill-14', name: 'Microsoft Azure', category: 'Cloud & DevOps' },
  { id: 'skill-15', name: 'Google Cloud Platform (GCP)', category: 'Cloud & DevOps' },
  { id: 'skill-16', name: 'Docker', category: 'Cloud & DevOps' },
  { id: 'skill-17', name: 'Kubernetes', category: 'Cloud & DevOps' },
  { id: 'skill-18', name: 'Terraform', category: 'Cloud & DevOps' },
  { id: 'skill-19', name: 'Jenkins', category: 'Cloud & DevOps' },
  { id: 'skill-20', name: 'GitHub Actions', category: 'Cloud & DevOps' },
  { id: 'skill-21', name: 'CI/CD Pipelines', category: 'Cloud & DevOps' },
  { id: 'skill-22', name: 'Ansible', category: 'Cloud & DevOps' },

  // Databases
  { id: 'skill-23', name: 'PostgreSQL', category: 'Databases' },
  { id: 'skill-24', name: 'MySQL', category: 'Databases' },
  { id: 'skill-25', name: 'MongoDB', category: 'Databases' },
  { id: 'skill-26', name: 'Redis', category: 'Databases' },
  { id: 'skill-27', name: 'Elasticsearch', category: 'Databases' },
  { id: 'skill-28', name: 'Oracle Database', category: 'Databases' },
  { id: 'skill-29', name: 'Microsoft SQL Server', category: 'Databases' },
  { id: 'skill-30', name: 'DynamoDB', category: 'Databases' },

  // Frameworks & Libraries
  { id: 'skill-31', name: 'React.js', category: 'Frameworks & Libraries' },
  { id: 'skill-32', name: 'Next.js', category: 'Frameworks & Libraries' },
  { id: 'skill-33', name: 'Angular', category: 'Frameworks & Libraries' },
  { id: 'skill-34', name: 'Vue.js', category: 'Frameworks & Libraries' },
  { id: 'skill-35', name: 'Node.js', category: 'Frameworks & Libraries' },
  { id: 'skill-36', name: 'Express.js', category: 'Frameworks & Libraries' },
  { id: 'skill-37', name: 'Django', category: 'Frameworks & Libraries' },
  { id: 'skill-38', name: 'FastAPI', category: 'Frameworks & Libraries' },
  { id: 'skill-39', name: 'Spring Boot', category: 'Frameworks & Libraries' },
  { id: 'skill-40', name: '.NET Core', category: 'Frameworks & Libraries' },

  // Tools & Platforms
  { id: 'skill-41', name: 'Git', category: 'Tools & Platforms' },
  { id: 'skill-42', name: 'Jira', category: 'Tools & Platforms' },
  { id: 'skill-43', name: 'Confluence', category: 'Tools & Platforms' },
  { id: 'skill-44', name: 'Slack', category: 'Tools & Platforms' },
  { id: 'skill-45', name: 'VS Code', category: 'Tools & Platforms' },
  { id: 'skill-46', name: 'IntelliJ IDEA', category: 'Tools & Platforms' },
  { id: 'skill-47', name: 'Postman', category: 'Tools & Platforms' },
  { id: 'skill-48', name: 'Figma', category: 'Tools & Platforms' },

  // Soft Skills
  { id: 'skill-49', name: 'Team Leadership', category: 'Soft Skills' },
  { id: 'skill-50', name: 'Communication', category: 'Soft Skills' },
  { id: 'skill-51', name: 'Problem Solving', category: 'Soft Skills' },
  { id: 'skill-52', name: 'Critical Thinking', category: 'Soft Skills' },
  { id: 'skill-53', name: 'Time Management', category: 'Soft Skills' },
  { id: 'skill-54', name: 'Collaboration', category: 'Soft Skills' },

  // Project Management
  { id: 'skill-55', name: 'Agile/Scrum', category: 'Project Management' },
  { id: 'skill-56', name: 'Kanban', category: 'Project Management' },
  { id: 'skill-57', name: 'Waterfall', category: 'Project Management' },
  { id: 'skill-58', name: 'Risk Management', category: 'Project Management' },
  { id: 'skill-59', name: 'Stakeholder Management', category: 'Project Management' },

  // Data & Analytics
  { id: 'skill-60', name: 'Data Analysis', category: 'Data & Analytics' },
  { id: 'skill-61', name: 'Machine Learning', category: 'Data & Analytics' },
  { id: 'skill-62', name: 'Data Visualization', category: 'Data & Analytics' },
  { id: 'skill-63', name: 'Apache Spark', category: 'Data & Analytics' },
  { id: 'skill-64', name: 'Tableau', category: 'Data & Analytics' },
  { id: 'skill-65', name: 'Power BI', category: 'Data & Analytics' },

  // Security
  { id: 'skill-66', name: 'Cybersecurity', category: 'Security' },
  { id: 'skill-67', name: 'Penetration Testing', category: 'Security' },
  { id: 'skill-68', name: 'OAuth/OIDC', category: 'Security' },
  { id: 'skill-69', name: 'OWASP', category: 'Security' },

  // Design
  { id: 'skill-70', name: 'UI/UX Design', category: 'Design' },
  { id: 'skill-71', name: 'Responsive Design', category: 'Design' },
  { id: 'skill-72', name: 'Wireframing', category: 'Design' },
  { id: 'skill-73', name: 'Prototyping', category: 'Design' },
];

const certifications = [
  // AWS Certifications
  { id: 'cert-1', name: 'AWS Solutions Architect - Associate', provider: 'Amazon Web Services', category: 'Cloud Computing' },
  { id: 'cert-2', name: 'AWS Solutions Architect - Professional', provider: 'Amazon Web Services', category: 'Cloud Computing' },
  { id: 'cert-3', name: 'AWS Developer - Associate', provider: 'Amazon Web Services', category: 'Cloud Computing' },
  { id: 'cert-4', name: 'AWS DevOps Engineer - Professional', provider: 'Amazon Web Services', category: 'DevOps' },
  { id: 'cert-5', name: 'AWS Security - Specialty', provider: 'Amazon Web Services', category: 'Security' },
  { id: 'cert-6', name: 'AWS Database - Specialty', provider: 'Amazon Web Services', category: 'Database' },
  { id: 'cert-7', name: 'AWS Data Analytics - Specialty', provider: 'Amazon Web Services', category: 'Data & Analytics' },

  // Microsoft Certifications
  { id: 'cert-8', name: 'Azure Administrator Associate', provider: 'Microsoft', category: 'Cloud Computing' },
  { id: 'cert-9', name: 'Azure Solutions Architect Expert', provider: 'Microsoft', category: 'Cloud Computing' },
  { id: 'cert-10', name: 'Azure Developer Associate', provider: 'Microsoft', category: 'Development' },
  { id: 'cert-11', name: 'Azure DevOps Engineer Expert', provider: 'Microsoft', category: 'DevOps' },
  { id: 'cert-12', name: 'Azure Security Engineer Associate', provider: 'Microsoft', category: 'Security' },
  { id: 'cert-13', name: 'Microsoft 365 Certified: Enterprise Administrator Expert', provider: 'Microsoft', category: 'Cloud Computing' },

  // Google Cloud Certifications
  { id: 'cert-14', name: 'Google Cloud Associate Cloud Engineer', provider: 'Google Cloud', category: 'Cloud Computing' },
  { id: 'cert-15', name: 'Google Cloud Professional Cloud Architect', provider: 'Google Cloud', category: 'Cloud Computing' },
  { id: 'cert-16', name: 'Google Cloud Professional Data Engineer', provider: 'Google Cloud', category: 'Data & Analytics' },
  { id: 'cert-17', name: 'Google Cloud Professional DevOps Engineer', provider: 'Google Cloud', category: 'DevOps' },
  { id: 'cert-18', name: 'Google Cloud Professional Cloud Security Engineer', provider: 'Google Cloud', category: 'Security' },

  // Oracle Certifications
  { id: 'cert-19', name: 'Oracle Cloud Infrastructure Architect Associate', provider: 'Oracle', category: 'Cloud Computing' },
  { id: 'cert-20', name: 'Oracle Database SQL Certified Associate', provider: 'Oracle', category: 'Database' },
  { id: 'cert-21', name: 'Oracle Java SE Programmer', provider: 'Oracle', category: 'Development' },

  // Cisco Certifications
  { id: 'cert-22', name: 'CCNA (Cisco Certified Network Associate)', provider: 'Cisco', category: 'Networking' },
  { id: 'cert-23', name: 'CCNP (Cisco Certified Network Professional)', provider: 'Cisco', category: 'Networking' },
  { id: 'cert-24', name: 'CCIE (Cisco Certified Internetwork Expert)', provider: 'Cisco', category: 'Networking' },

  // CompTIA Certifications
  { id: 'cert-25', name: 'CompTIA Security+', provider: 'CompTIA', category: 'Security' },
  { id: 'cert-26', name: 'CompTIA Network+', provider: 'CompTIA', category: 'Networking' },
  { id: 'cert-27', name: 'CompTIA A+', provider: 'CompTIA', category: 'Development' },
  { id: 'cert-28', name: 'CompTIA Cloud+', provider: 'CompTIA', category: 'Cloud Computing' },
  { id: 'cert-29', name: 'CompTIA CySA+', provider: 'CompTIA', category: 'Security' },

  // Scrum & Agile Certifications
  { id: 'cert-30', name: 'Certified ScrumMaster (CSM)', provider: 'Scrum Alliance', category: 'Project Management' },
  { id: 'cert-31', name: 'Certified Scrum Product Owner (CSPO)', provider: 'Scrum Alliance', category: 'Project Management' },
  { id: 'cert-32', name: 'Advanced Certified ScrumMaster (A-CSM)', provider: 'Scrum Alliance', category: 'Project Management' },

  // PMI Certifications
  { id: 'cert-33', name: 'PMP (Project Management Professional)', provider: 'PMI', category: 'Project Management' },
  { id: 'cert-34', name: 'PMI-ACP (Agile Certified Practitioner)', provider: 'PMI', category: 'Project Management' },
  { id: 'cert-35', name: 'CAPM (Certified Associate in Project Management)', provider: 'PMI', category: 'Project Management' },

  // HashiCorp Certifications
  { id: 'cert-36', name: 'HashiCorp Terraform Associate', provider: 'HashiCorp', category: 'DevOps' },
  { id: 'cert-37', name: 'HashiCorp Vault Associate', provider: 'HashiCorp', category: 'Security' },

  // Kubernetes Certifications
  { id: 'cert-38', name: 'Certified Kubernetes Administrator (CKA)', provider: 'Kubernetes', category: 'DevOps' },
  { id: 'cert-39', name: 'Certified Kubernetes Application Developer (CKAD)', provider: 'Kubernetes', category: 'DevOps' },
  { id: 'cert-40', name: 'Certified Kubernetes Security Specialist (CKS)', provider: 'Kubernetes', category: 'Security' },

  // Salesforce Certifications
  { id: 'cert-41', name: 'Salesforce Administrator', provider: 'Salesforce', category: 'Development' },
  { id: 'cert-42', name: 'Salesforce Platform Developer I', provider: 'Salesforce', category: 'Development' },
  { id: 'cert-43', name: 'Salesforce Architect', provider: 'Salesforce', category: 'Development' },

  // Red Hat Certifications
  { id: 'cert-44', name: 'Red Hat Certified System Administrator (RHCSA)', provider: 'Red Hat', category: 'DevOps' },
  { id: 'cert-45', name: 'Red Hat Certified Engineer (RHCE)', provider: 'Red Hat', category: 'DevOps' },
  { id: 'cert-46', name: 'Red Hat Certified OpenShift Administrator', provider: 'Red Hat', category: 'DevOps' },
];

const employees = [
  {
    id: 'emp-1',
    userId: 'user-1',
    name: 'Priya Sharma',
    email: 'priya.sharma@company.com',
    avatar: '',
    department: 'Engineering',
    title: 'Senior Software Engineer',
    joinDate: '2021-03-15',
    yearsOfExperience: 6,
    currentProject: 'E-Commerce Platform',
    team: 'Backend Team',
    manager: 'Rajesh Kumar',
    phone: '+91 98765 43210',
    location: 'Bangalore, India',
    bio: 'Passionate full-stack developer with expertise in cloud-native applications and microservices architecture.',
    skills: [
      { id: 'es-1', skillId: 'skill-3', skillName: 'Python', category: 'Programming Languages', proficiencyLevel: 'expert', yearsOfExperience: 5 },
      { id: 'es-2', skillId: 'skill-13', skillName: 'Amazon Web Services (AWS)', category: 'Cloud & DevOps', proficiencyLevel: 'advanced', yearsOfExperience: 4 },
      { id: 'es-3', skillId: 'skill-17', skillName: 'Kubernetes', category: 'Cloud & DevOps', proficiencyLevel: 'advanced', yearsOfExperience: 3 },
      { id: 'es-4', skillId: 'skill-23', skillName: 'PostgreSQL', category: 'Databases', proficiencyLevel: 'advanced', yearsOfExperience: 5 },
      { id: 'es-5', skillId: 'skill-38', skillName: 'FastAPI', category: 'Frameworks & Libraries', proficiencyLevel: 'expert', yearsOfExperience: 3 },
      { id: 'es-6', skillId: 'skill-55', skillName: 'Agile/Scrum', category: 'Project Management', proficiencyLevel: 'advanced', yearsOfExperience: 4 },
    ],
    certifications: [
      { id: 'ec-1', certificationId: 'cert-1', certificationName: 'AWS Solutions Architect - Associate', provider: 'Amazon Web Services', issueDate: '2023-06-15', expiryDate: '2026-06-15', credentialId: 'AWS-SAA-001234', status: 'active' },
      { id: 'ec-2', certificationId: 'cert-38', certificationName: 'Certified Kubernetes Administrator (CKA)', provider: 'Kubernetes', issueDate: '2023-09-20', expiryDate: '2026-09-20', credentialId: 'CKA-2023-5678', status: 'active' },
      { id: 'ec-3', certificationId: 'cert-33', certificationName: 'PMP (Project Management Professional)', provider: 'PMI', issueDate: '2022-01-10', expiryDate: '2025-01-10', credentialId: 'PMP-123456', status: 'expired' },
    ],
  },
  {
    id: 'emp-2',
    userId: 'user-2',
    name: 'Amit Verma',
    email: 'amit.verma@company.com',
    avatar: '',
    department: 'Engineering',
    title: 'DevOps Engineer',
    joinDate: '2020-07-01',
    yearsOfExperience: 8,
    currentProject: 'Cloud Infrastructure',
    team: 'DevOps Team',
    manager: 'Rajesh Kumar',
    phone: '+91 98765 43211',
    location: 'Mumbai, India',
    bio: 'DevOps specialist focusing on automation, CI/CD, and cloud infrastructure management.',
    skills: [
      { id: 'es-7', skillId: 'skill-16', skillName: 'Docker', category: 'Cloud & DevOps', proficiencyLevel: 'expert', yearsOfExperience: 6 },
      { id: 'es-8', skillId: 'skill-17', skillName: 'Kubernetes', category: 'Cloud & DevOps', proficiencyLevel: 'expert', yearsOfExperience: 5 },
      { id: 'es-9', skillId: 'skill-18', skillName: 'Terraform', category: 'Cloud & DevOps', proficiencyLevel: 'expert', yearsOfExperience: 4 },
      { id: 'es-10', skillId: 'skill-13', skillName: 'Amazon Web Services (AWS)', category: 'Cloud & DevOps', proficiencyLevel: 'expert', yearsOfExperience: 7 },
      { id: 'es-11', skillId: 'skill-3', skillName: 'Python', category: 'Programming Languages', proficiencyLevel: 'advanced', yearsOfExperience: 5 },
      { id: 'es-12', skillId: 'skill-21', skillName: 'CI/CD Pipelines', category: 'Cloud & DevOps', proficiencyLevel: 'expert', yearsOfExperience: 6 },
    ],
    certifications: [
      { id: 'ec-4', certificationId: 'cert-2', certificationName: 'AWS Solutions Architect - Professional', provider: 'Amazon Web Services', issueDate: '2023-03-10', expiryDate: '2026-03-10', credentialId: 'AWS-SAP-002345', status: 'active' },
      { id: 'ec-5', certificationId: 'cert-4', certificationName: 'AWS DevOps Engineer - Professional', provider: 'Amazon Web Services', issueDate: '2023-08-05', expiryDate: '2026-08-05', credentialId: 'AWS-DOP-003456', status: 'active' },
      { id: 'ec-6', certificationId: 'cert-36', certificationName: 'HashiCorp Terraform Associate', provider: 'HashiCorp', issueDate: '2024-01-15', expiryDate: '2026-01-20', credentialId: 'TF-2024-789', status: 'expiring_soon' },
      { id: 'ec-7', certificationId: 'cert-38', certificationName: 'Certified Kubernetes Administrator (CKA)', provider: 'Kubernetes', issueDate: '2022-11-20', expiryDate: '2025-11-20', credentialId: 'CKA-2022-1234', status: 'active' },
    ],
  },
  {
    id: 'emp-3',
    userId: 'user-3',
    name: 'Sneha Patel',
    email: 'sneha.patel@company.com',
    avatar: '',
    department: 'Engineering',
    title: 'Frontend Developer',
    joinDate: '2022-01-10',
    yearsOfExperience: 4,
    currentProject: 'Customer Portal',
    team: 'Frontend Team',
    manager: 'Meera Singh',
    phone: '+91 98765 43212',
    location: 'Hyderabad, India',
    bio: 'Creative frontend developer passionate about building beautiful, responsive, and accessible web applications.',
    skills: [
      { id: 'es-13', skillId: 'skill-1', skillName: 'JavaScript', category: 'Programming Languages', proficiencyLevel: 'expert', yearsOfExperience: 4 },
      { id: 'es-14', skillId: 'skill-2', skillName: 'TypeScript', category: 'Programming Languages', proficiencyLevel: 'advanced', yearsOfExperience: 3 },
      { id: 'es-15', skillId: 'skill-31', skillName: 'React.js', category: 'Frameworks & Libraries', proficiencyLevel: 'expert', yearsOfExperience: 4 },
      { id: 'es-16', skillId: 'skill-32', skillName: 'Next.js', category: 'Frameworks & Libraries', proficiencyLevel: 'advanced', yearsOfExperience: 2 },
      { id: 'es-17', skillId: 'skill-70', skillName: 'UI/UX Design', category: 'Design', proficiencyLevel: 'intermediate', yearsOfExperience: 2 },
      { id: 'es-18', skillId: 'skill-71', skillName: 'Responsive Design', category: 'Design', proficiencyLevel: 'advanced', yearsOfExperience: 4 },
    ],
    certifications: [
      { id: 'ec-8', certificationId: 'cert-10', certificationName: 'Azure Developer Associate', provider: 'Microsoft', issueDate: '2024-05-20', expiryDate: '2026-05-20', credentialId: 'AZ-204-5678', status: 'active' },
    ],
  },
  {
    id: 'emp-4',
    userId: 'user-4',
    name: 'Vikram Reddy',
    email: 'vikram.reddy@company.com',
    avatar: '',
    department: 'Data Science',
    title: 'Data Engineer',
    joinDate: '2019-11-01',
    yearsOfExperience: 7,
    currentProject: 'Data Pipeline Optimization',
    team: 'Data Team',
    manager: 'Kavita Nair',
    phone: '+91 98765 43213',
    location: 'Chennai, India',
    bio: 'Data engineer with expertise in building scalable data pipelines and real-time analytics systems.',
    skills: [
      { id: 'es-19', skillId: 'skill-3', skillName: 'Python', category: 'Programming Languages', proficiencyLevel: 'expert', yearsOfExperience: 7 },
      { id: 'es-20', skillId: 'skill-63', skillName: 'Apache Spark', category: 'Data & Analytics', proficiencyLevel: 'expert', yearsOfExperience: 5 },
      { id: 'es-21', skillId: 'skill-60', skillName: 'Data Analysis', category: 'Data & Analytics', proficiencyLevel: 'advanced', yearsOfExperience: 6 },
      { id: 'es-22', skillId: 'skill-15', skillName: 'Google Cloud Platform (GCP)', category: 'Cloud & DevOps', proficiencyLevel: 'advanced', yearsOfExperience: 4 },
      { id: 'es-23', skillId: 'skill-25', skillName: 'MongoDB', category: 'Databases', proficiencyLevel: 'advanced', yearsOfExperience: 5 },
      { id: 'es-24', skillId: 'skill-27', skillName: 'Elasticsearch', category: 'Databases', proficiencyLevel: 'advanced', yearsOfExperience: 4 },
    ],
    certifications: [
      { id: 'ec-9', certificationId: 'cert-16', certificationName: 'Google Cloud Professional Data Engineer', provider: 'Google Cloud', issueDate: '2023-07-12', expiryDate: '2025-07-12', credentialId: 'GCP-PDE-9012', status: 'active' },
      { id: 'ec-10', certificationId: 'cert-7', certificationName: 'AWS Data Analytics - Specialty', provider: 'Amazon Web Services', issueDate: '2024-02-28', expiryDate: '2027-02-28', credentialId: 'AWS-DAS-3456', status: 'active' },
    ],
  },
  {
    id: 'emp-5',
    userId: 'user-5',
    name: 'Neha Gupta',
    email: 'neha.gupta@company.com',
    avatar: '',
    department: 'Security',
    title: 'Security Analyst',
    joinDate: '2021-08-15',
    yearsOfExperience: 5,
    currentProject: 'Security Audit',
    team: 'Security Team',
    manager: 'Arun Mehta',
    phone: '+91 98765 43214',
    location: 'Pune, India',
    bio: 'Cybersecurity professional specializing in application security, penetration testing, and security compliance.',
    skills: [
      { id: 'es-25', skillId: 'skill-66', skillName: 'Cybersecurity', category: 'Security', proficiencyLevel: 'expert', yearsOfExperience: 5 },
      { id: 'es-26', skillId: 'skill-67', skillName: 'Penetration Testing', category: 'Security', proficiencyLevel: 'advanced', yearsOfExperience: 4 },
      { id: 'es-27', skillId: 'skill-68', skillName: 'OAuth/OIDC', category: 'Security', proficiencyLevel: 'advanced', yearsOfExperience: 3 },
      { id: 'es-28', skillId: 'skill-69', skillName: 'OWASP', category: 'Security', proficiencyLevel: 'expert', yearsOfExperience: 5 },
      { id: 'es-29', skillId: 'skill-3', skillName: 'Python', category: 'Programming Languages', proficiencyLevel: 'intermediate', yearsOfExperience: 3 },
    ],
    certifications: [
      { id: 'ec-11', certificationId: 'cert-25', certificationName: 'CompTIA Security+', provider: 'CompTIA', issueDate: '2022-04-10', expiryDate: '2025-04-10', credentialId: 'SEC-2022-7890', status: 'active' },
      { id: 'ec-12', certificationId: 'cert-5', certificationName: 'AWS Security - Specialty', provider: 'Amazon Web Services', issueDate: '2023-11-05', expiryDate: '2026-11-05', credentialId: 'AWS-SCS-4567', status: 'active' },
      { id: 'ec-13', certificationId: 'cert-40', certificationName: 'Certified Kubernetes Security Specialist (CKS)', provider: 'Kubernetes', issueDate: '2024-06-20', expiryDate: '2026-06-20', credentialId: 'CKS-2024-2345', status: 'active' },
    ],
  },
  {
    id: 'emp-6',
    userId: 'user-6',
    name: 'Rahul Joshi',
    email: 'rahul.joshi@company.com',
    avatar: '',
    department: 'Engineering',
    title: 'Backend Developer',
    joinDate: '2023-02-01',
    yearsOfExperience: 3,
    currentProject: 'Payment Gateway',
    team: 'Backend Team',
    manager: 'Rajesh Kumar',
    phone: '+91 98765 43215',
    location: 'Delhi, India',
    bio: 'Backend developer with a focus on building robust APIs and microservices.',
    skills: [
      { id: 'es-30', skillId: 'skill-4', skillName: 'Java', category: 'Programming Languages', proficiencyLevel: 'advanced', yearsOfExperience: 3 },
      { id: 'es-31', skillId: 'skill-39', skillName: 'Spring Boot', category: 'Frameworks & Libraries', proficiencyLevel: 'advanced', yearsOfExperience: 3 },
      { id: 'es-32', skillId: 'skill-23', skillName: 'PostgreSQL', category: 'Databases', proficiencyLevel: 'intermediate', yearsOfExperience: 2 },
      { id: 'es-33', skillId: 'skill-26', skillName: 'Redis', category: 'Databases', proficiencyLevel: 'intermediate', yearsOfExperience: 2 },
      { id: 'es-34', skillId: 'skill-16', skillName: 'Docker', category: 'Cloud & DevOps', proficiencyLevel: 'intermediate', yearsOfExperience: 2 },
    ],
    certifications: [
      { id: 'ec-14', certificationId: 'cert-21', certificationName: 'Oracle Java SE Programmer', provider: 'Oracle', issueDate: '2024-03-15', expiryDate: '2027-03-15', credentialId: 'JAVA-2024-1234', status: 'active' },
    ],
  },
  {
    id: 'emp-7',
    userId: 'user-7',
    name: 'Anjali Menon',
    email: 'anjali.menon@company.com',
    avatar: '',
    department: 'Project Management',
    title: 'Project Manager',
    joinDate: '2018-05-20',
    yearsOfExperience: 10,
    currentProject: 'Digital Transformation',
    team: 'PMO',
    manager: 'Suresh Iyer',
    phone: '+91 98765 43216',
    location: 'Bangalore, India',
    bio: 'Experienced project manager with PMP certification and expertise in Agile methodologies.',
    skills: [
      { id: 'es-35', skillId: 'skill-55', skillName: 'Agile/Scrum', category: 'Project Management', proficiencyLevel: 'expert', yearsOfExperience: 8 },
      { id: 'es-36', skillId: 'skill-49', skillName: 'Team Leadership', category: 'Soft Skills', proficiencyLevel: 'expert', yearsOfExperience: 10 },
      { id: 'es-37', skillId: 'skill-58', skillName: 'Risk Management', category: 'Project Management', proficiencyLevel: 'advanced', yearsOfExperience: 7 },
      { id: 'es-38', skillId: 'skill-59', skillName: 'Stakeholder Management', category: 'Project Management', proficiencyLevel: 'expert', yearsOfExperience: 9 },
      { id: 'es-39', skillId: 'skill-42', skillName: 'Jira', category: 'Tools & Platforms', proficiencyLevel: 'expert', yearsOfExperience: 8 },
    ],
    certifications: [
      { id: 'ec-15', certificationId: 'cert-33', certificationName: 'PMP (Project Management Professional)', provider: 'PMI', issueDate: '2020-09-10', expiryDate: '2026-09-10', credentialId: 'PMP-789012', status: 'active' },
      { id: 'ec-16', certificationId: 'cert-30', certificationName: 'Certified ScrumMaster (CSM)', provider: 'Scrum Alliance', issueDate: '2019-03-05', expiryDate: '2025-03-05', credentialId: 'CSM-345678', status: 'active' },
      { id: 'ec-17', certificationId: 'cert-34', certificationName: 'PMI-ACP (Agile Certified Practitioner)', provider: 'PMI', issueDate: '2021-06-20', expiryDate: '2024-06-20', credentialId: 'PMI-ACP-901234', status: 'expired' },
    ],
  },
  {
    id: 'emp-8',
    userId: 'user-8',
    name: 'Karthik Sundaram',
    email: 'karthik.sundaram@company.com',
    avatar: '',
    department: 'Engineering',
    title: 'Full Stack Developer',
    joinDate: '2020-10-15',
    yearsOfExperience: 5,
    currentProject: 'HR Portal',
    team: 'Product Team',
    manager: 'Meera Singh',
    phone: '+91 98765 43217',
    location: 'Chennai, India',
    bio: 'Full stack developer experienced in both frontend and backend technologies.',
    skills: [
      { id: 'es-40', skillId: 'skill-1', skillName: 'JavaScript', category: 'Programming Languages', proficiencyLevel: 'expert', yearsOfExperience: 5 },
      { id: 'es-41', skillId: 'skill-2', skillName: 'TypeScript', category: 'Programming Languages', proficiencyLevel: 'advanced', yearsOfExperience: 3 },
      { id: 'es-42', skillId: 'skill-31', skillName: 'React.js', category: 'Frameworks & Libraries', proficiencyLevel: 'advanced', yearsOfExperience: 4 },
      { id: 'es-43', skillId: 'skill-35', skillName: 'Node.js', category: 'Frameworks & Libraries', proficiencyLevel: 'advanced', yearsOfExperience: 4 },
      { id: 'es-44', skillId: 'skill-25', skillName: 'MongoDB', category: 'Databases', proficiencyLevel: 'advanced', yearsOfExperience: 4 },
      { id: 'es-45', skillId: 'skill-14', skillName: 'Microsoft Azure', category: 'Cloud & DevOps', proficiencyLevel: 'intermediate', yearsOfExperience: 2 },
    ],
    certifications: [
      { id: 'ec-18', certificationId: 'cert-8', certificationName: 'Azure Administrator Associate', provider: 'Microsoft', issueDate: '2024-01-10', expiryDate: '2026-01-25', credentialId: 'AZ-104-6789', status: 'expiring_soon' },
    ],
  },
  {
    id: 'emp-9',
    userId: 'user-9',
    name: 'Divya Krishnan',
    email: 'divya.krishnan@company.com',
    avatar: '',
    department: 'Data Science',
    title: 'Machine Learning Engineer',
    joinDate: '2021-04-01',
    yearsOfExperience: 5,
    currentProject: 'Recommendation Engine',
    team: 'ML Team',
    manager: 'Kavita Nair',
    phone: '+91 98765 43218',
    location: 'Bangalore, India',
    bio: 'ML engineer with expertise in building and deploying production-ready machine learning models.',
    skills: [
      { id: 'es-46', skillId: 'skill-3', skillName: 'Python', category: 'Programming Languages', proficiencyLevel: 'expert', yearsOfExperience: 5 },
      { id: 'es-47', skillId: 'skill-61', skillName: 'Machine Learning', category: 'Data & Analytics', proficiencyLevel: 'expert', yearsOfExperience: 5 },
      { id: 'es-48', skillId: 'skill-60', skillName: 'Data Analysis', category: 'Data & Analytics', proficiencyLevel: 'advanced', yearsOfExperience: 4 },
      { id: 'es-49', skillId: 'skill-13', skillName: 'Amazon Web Services (AWS)', category: 'Cloud & DevOps', proficiencyLevel: 'advanced', yearsOfExperience: 3 },
      { id: 'es-50', skillId: 'skill-17', skillName: 'Kubernetes', category: 'Cloud & DevOps', proficiencyLevel: 'intermediate', yearsOfExperience: 2 },
    ],
    certifications: [
      { id: 'ec-19', certificationId: 'cert-7', certificationName: 'AWS Data Analytics - Specialty', provider: 'Amazon Web Services', issueDate: '2023-09-15', expiryDate: '2026-09-15', credentialId: 'AWS-DAS-7890', status: 'active' },
    ],
  },
  {
    id: 'emp-10',
    userId: 'user-10',
    name: 'Sanjay Bhatt',
    email: 'sanjay.bhatt@company.com',
    avatar: '',
    department: 'Engineering',
    title: 'Site Reliability Engineer',
    joinDate: '2019-06-01',
    yearsOfExperience: 8,
    currentProject: 'Platform Reliability',
    team: 'SRE Team',
    manager: 'Rajesh Kumar',
    phone: '+91 98765 43219',
    location: 'Mumbai, India',
    bio: 'SRE with deep expertise in system reliability, monitoring, and incident management.',
    skills: [
      { id: 'es-51', skillId: 'skill-13', skillName: 'Amazon Web Services (AWS)', category: 'Cloud & DevOps', proficiencyLevel: 'expert', yearsOfExperience: 7 },
      { id: 'es-52', skillId: 'skill-17', skillName: 'Kubernetes', category: 'Cloud & DevOps', proficiencyLevel: 'expert', yearsOfExperience: 5 },
      { id: 'es-53', skillId: 'skill-3', skillName: 'Python', category: 'Programming Languages', proficiencyLevel: 'advanced', yearsOfExperience: 6 },
      { id: 'es-54', skillId: 'skill-6', skillName: 'Go', category: 'Programming Languages', proficiencyLevel: 'advanced', yearsOfExperience: 4 },
      { id: 'es-55', skillId: 'skill-18', skillName: 'Terraform', category: 'Cloud & DevOps', proficiencyLevel: 'expert', yearsOfExperience: 5 },
      { id: 'es-56', skillId: 'skill-21', skillName: 'CI/CD Pipelines', category: 'Cloud & DevOps', proficiencyLevel: 'expert', yearsOfExperience: 6 },
    ],
    certifications: [
      { id: 'ec-20', certificationId: 'cert-2', certificationName: 'AWS Solutions Architect - Professional', provider: 'Amazon Web Services', issueDate: '2022-05-20', expiryDate: '2025-05-20', credentialId: 'AWS-SAP-5678', status: 'active' },
      { id: 'ec-21', certificationId: 'cert-38', certificationName: 'Certified Kubernetes Administrator (CKA)', provider: 'Kubernetes', issueDate: '2023-02-10', expiryDate: '2026-02-10', credentialId: 'CKA-2023-9012', status: 'active' },
      { id: 'ec-22', certificationId: 'cert-44', certificationName: 'Red Hat Certified System Administrator (RHCSA)', provider: 'Red Hat', issueDate: '2021-11-15', expiryDate: '2024-11-15', credentialId: 'RHCSA-3456', status: 'expired' },
    ],
  },
];

const workLogs = [
  { id: 'wl-1', date: '2026-01-19', title: 'API Development', description: 'Implemented new REST endpoints for user authentication module. Added JWT token refresh functionality.', hoursWorked: 7, projectName: 'E-Commerce Platform', tags: ['API', 'Authentication'] },
  { id: 'wl-2', date: '2026-01-18', title: 'Code Review Session', description: 'Reviewed pull requests from junior developers. Provided feedback on code quality and best practices.', hoursWorked: 3, projectName: 'E-Commerce Platform', tags: ['Code Review'] },
  { id: 'wl-3', date: '2026-01-18', title: 'Database Optimization', description: 'Optimized slow queries in the order processing module. Added proper indexing.', hoursWorked: 4, projectName: 'E-Commerce Platform', tags: ['Database', 'Performance'] },
  { id: 'wl-4', date: '2026-01-17', title: 'Sprint Planning', description: 'Participated in sprint planning meeting. Estimated stories for the upcoming sprint.', hoursWorked: 2, projectName: 'E-Commerce Platform', tags: ['Agile', 'Planning'] },
  { id: 'wl-5', date: '2026-01-17', title: 'Feature Development', description: 'Started working on the new payment integration feature. Set up the basic structure.', hoursWorked: 5, projectName: 'E-Commerce Platform', tags: ['Feature', 'Payment'] },
  { id: 'wl-6', date: '2026-01-16', title: 'Bug Fixes', description: 'Fixed critical bug in cart calculation logic. Updated unit tests.', hoursWorked: 6, projectName: 'E-Commerce Platform', tags: ['Bug Fix', 'Testing'] },
  { id: 'wl-7', date: '2026-01-15', title: 'Documentation', description: 'Updated API documentation for new endpoints. Created Swagger specifications.', hoursWorked: 4, projectName: 'E-Commerce Platform', tags: ['Documentation'] },
  { id: 'wl-8', date: '2026-01-14', title: 'Team Collaboration', description: 'Paired with frontend developer to integrate new API endpoints. Resolved CORS issues.', hoursWorked: 6, projectName: 'E-Commerce Platform', tags: ['Collaboration', 'Integration'] },
  { id: 'wl-9', date: '2026-01-13', title: 'Infrastructure Setup', description: 'Set up staging environment for new microservice. Configured Kubernetes deployments.', hoursWorked: 7, projectName: 'E-Commerce Platform', tags: ['DevOps', 'Kubernetes'] },
  { id: 'wl-10', date: '2026-01-10', title: 'Training Session', description: 'Conducted training session on FastAPI best practices for the team.', hoursWorked: 3, projectName: 'E-Commerce Platform', tags: ['Training', 'Knowledge Sharing'] },
];

// --- DATA END ---

async function main() {
  console.log('Start seeding ...');

  // Clean up
  await prisma.workLog.deleteMany();
  await prisma.employeeCertification.deleteMany();
  await prisma.employeeSkill.deleteMany();
  await prisma.employee.deleteMany();
  await prisma.team.deleteMany();
  await prisma.project.deleteMany();
  await prisma.user.deleteMany();
  await prisma.certification.deleteMany();
  await prisma.skill.deleteMany();

  // 1. Seed Skills
  const skillMap = new Map<string, string>(); // MockID -> DB ID
  for (const s of skills) {
    const dbSkill = await prisma.skill.create({
      data: {
        name: s.name,
        category: s.category,
      },
    });
    skillMap.set(s.id, dbSkill.id);
  }

  // 2. Seed Certifications
  const certMap = new Map<string, string>();
  for (const c of certifications) {
    const dbCert = await prisma.certification.create({
      data: {
        name: c.name,
        provider: c.provider,
        category: c.category,
      },
    });
    certMap.set(c.id, dbCert.id);
  }

  // 3. Seed Projects
  const projects = new Map<string, string>();
  const projectNames = [...new Set(employees.map(e => e.currentProject).filter(Boolean) as string[])];
  
  for (const pName of projectNames) {
    const dbProject = await prisma.project.create({
      data: {
        name: pName,
        client: 'Internal Client', 
        startDate: new Date(),
        status: 'active',
        teamSize: 0,
      }
    });
    projects.set(pName, dbProject.id);
  }

  // 4. Seed Users, Employees, Teams
  // We'll create teams as we encounter them or pre-group. 
  // Let's create a map of TeamName -> ProjectName from employee data
  const teamProjectMap = new Map<string, string>();
  for (const emp of employees) {
    if (emp.team && emp.currentProject) {
      teamProjectMap.set(emp.team, emp.currentProject);
    }
  }

  const empMap = new Map<string, string>(); // MockID -> DB ID of Employee
  const nameToIdMap = new Map<string, string>(); // Name -> DB ID of Employee
  
  // Create Users & Employees
  for (const emp of employees) {
    // Determine Role
    let role = 'employee';
    if (emp.id === 'emp-10' || emp.title.includes('Manager') || emp.title.includes('Architect')) {
       // Just a heuristic. Actually in mock data 'Rajesh Kumar' is manager for many.
       // Let's check if this person IS a manager of anyone?
       if (employees.some(e => e.manager === emp.name)) {
         role = 'manager';
       }
    }

    const user = await prisma.user.create({
      data: {
        email: emp.email,
        name: emp.name,
        role: role,
        image: emp.avatar,
      }
    });

    const dbEmp = await prisma.employee.create({
      data: {
        userId: user.id,
        department: emp.department,
        title: emp.title,
        joinDate: new Date(emp.joinDate),
        yearsOfExperience: emp.yearsOfExperience,
        currentProject: emp.currentProject,
        phone: emp.phone,
        location: emp.location,
        bio: emp.bio,
      }
    });
    
    empMap.set(emp.id, dbEmp.id);
    nameToIdMap.set(emp.name, dbEmp.id);
  }

  // Create Teams
  const teams = new Map<string, string>();
  for (const [teamName, projectName] of teamProjectMap.entries()) {
    const projectId = projects.get(projectName);
    if (!projectId) continue;

    // Find manager
    const teamMembers = employees.filter(e => e.team === teamName);
    const managerName = teamMembers[0]?.manager;
    let managerId = managerName ? nameToIdMap.get(managerName) : null;
    
    if (!managerId && teamMembers.length > 0) {
       // Fallback to first member
       managerId = nameToIdMap.get(teamMembers[0].name);
    }
    
    if (!managerId) continue; 

    // Check if team already exists (unique name constaint?) Schema only on ID. 
    // We iterate Map keys so unique.
    const dbTeam = await prisma.team.create({
      data: {
        name: teamName,
        projectId: projectId,
        managerId: managerId,
      }
    });
    teams.set(teamName, dbTeam.id);
  }

  // Update Employees with Team & Manager & Skills & Certs
  for (const emp of employees) {
    const dbEmpId = empMap.get(emp.id);
    if (!dbEmpId) continue;

    const teamId = emp.team ? teams.get(emp.team) : undefined;
    const managerId = emp.manager ? nameToIdMap.get(emp.manager) : undefined;
    
    await prisma.employee.update({
      where: { id: dbEmpId },
      data: {
        teamId: teamId,
        managerId: managerId,
      }
    });

    for (const s of emp.skills) {
      const skillId = skillMap.get(s.skillId);
      if (skillId) {
        // cast proficiency to string
        const proficiency = s.proficiencyLevel as string;
        await prisma.employeeSkill.create({
          data: {
            employeeId: dbEmpId,
            skillId: skillId,
            proficiencyLevel: proficiency,
            yearsOfExperience: s.yearsOfExperience,
          }
        });
      }
    }

    for (const c of emp.certifications) {
      const certId = certMap.get(c.certificationId);
      if (certId) {
        await prisma.employeeCertification.create({
          data: {
            employeeId: dbEmpId,
            certificationId: certId,
            issueDate: new Date(c.issueDate),
            expiryDate: new Date(c.expiryDate),
            credentialId: c.credentialId,
            status: c.status,
          }
        });
      }
    }
  }

  // Seed Worklogs for emp-1
  const priyaId = empMap.get('emp-1');
  if (priyaId) {
    for (const log of workLogs) {
      await prisma.workLog.create({
        data: {
          employeeId: priyaId,
          date: new Date(log.date),
          title: log.title,
          description: log.description,
          hoursWorked: log.hoursWorked,
          projectName: log.projectName,
          tags: log.tags || [],
        }
      });
    }
  }

  console.log('Seeding finished.');
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
