import { Skill } from '@/types';

export const skillCategories = [
  'Programming Languages',
  'Cloud & DevOps',
  'Databases',
  'Frameworks & Libraries',
  'Tools & Platforms',
  'Soft Skills',
  'Project Management',
  'Data & Analytics',
  'Security',
  'Design',
];

export const skills: Skill[] = [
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

export const getSkillsByCategory = (category: string) => {
  return skills.filter((skill) => skill.category === category);
};

export const getSkillById = (id: string) => {
  return skills.find((skill) => skill.id === id);
};

export const searchSkills = (query: string) => {
  const lowerQuery = query.toLowerCase();
  return skills.filter(
    (skill) =>
      skill.name.toLowerCase().includes(lowerQuery) ||
      skill.category.toLowerCase().includes(lowerQuery)
  );
};
