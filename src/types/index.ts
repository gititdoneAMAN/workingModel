// User and Authentication Types
export interface User {
  id: string;
  email: string;
  name: string;
  role: 'employee' | 'manager';
  avatar?: string;
  department?: string;
  title?: string;
}

// Skill Types
export interface Skill {
  id: string;
  name: string;
  category: string;
}

// Certification Types
export interface Certification {
  id: string;
  name: string;
  provider: string;
  category: string;
}

// Employee Certification (with dates)
export interface EmployeeCertification {
  id: string;
  certificationId: string;
  certificationName: string;
  provider: string;
  issueDate: string;
  expiryDate: string;
  credentialId?: string;
  status: 'active' | 'expiring_soon' | 'expired';
}

// Employee Skill (with proficiency)
export interface EmployeeSkill {
  id: string;
  skillId: string;
  skillName: string;
  category: string;
  proficiencyLevel: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  yearsOfExperience: number;
}

// Work Log Entry
export interface WorkLogEntry {
  id: string;
  date: string;
  title: string;
  description: string;
  hoursWorked: number;
  projectName?: string;
  tags?: string[];
}

// Employee Profile
export interface Employee {
  id: string;
  userId: string;
  name: string;
  email: string;
  avatar?: string;
  department: string;
  title: string;
  joinDate: string;
  yearsOfExperience: number;
  skills: EmployeeSkill[];
  certifications: EmployeeCertification[];
  currentProject?: string;
  team?: string;
  manager?: string;
  phone?: string;
  location?: string;
  bio?: string;
}

// Project
export interface Project {
  id: string;
  name: string;
  client: string;
  startDate: string;
  endDate?: string;
  status: 'active' | 'completed' | 'on_hold';
  teamSize: number;
}

// Team
export interface Team {
  id: string;
  name: string;
  projectId: string;
  managerId: string;
  members: string[];
}

// Dashboard Metrics
export interface DashboardMetrics {
  totalEmployees: number;
  totalSkills: number;
  totalCertifications: number;
  activeProjects: number;
  expiringCertifications: number;
  skillDistribution: { skill: string; count: number }[];
  certificationDistribution: { certification: string; count: number }[];
  departmentDistribution: { department: string; count: number }[];
  experienceDistribution: { range: string; count: number }[];
}

// Employee Dashboard Metrics
export interface EmployeeDashboardMetrics {
  profileCompletion: number;
  totalSkills: number;
  totalCertifications: number;
  expiringCertifications: number;
  workLogEntriesThisMonth: number;
  hoursLoggedThisMonth: number;
  upcomingExpirations: EmployeeCertification[];
  recentWorkLogs: WorkLogEntry[];
  skillsByCategory: { category: string; count: number }[];
}

// Search Filters
export interface SearchFilters {
  skills: string[];
  certifications: string[];
  departments: string[];
  experienceMin?: number;
  experienceMax?: number;
  projects?: string[];
  teams?: string[];
}

// API Response Types (for future integration)
export interface ApiResponse<T> {
  data: T;
  success: boolean;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
