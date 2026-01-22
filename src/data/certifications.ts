import { Certification } from '@/types';

export const certificationProviders = [
  'Amazon Web Services',
  'Microsoft',
  'Google Cloud',
  'Oracle',
  'Cisco',
  'CompTIA',
  'Scrum Alliance',
  'PMI',
  'HashiCorp',
  'Kubernetes',
  'Salesforce',
  'Red Hat',
];

export const certificationCategories = [
  'Cloud Computing',
  'Development',
  'Security',
  'Networking',
  'Project Management',
  'Data & Analytics',
  'DevOps',
  'Database',
];

export const certifications: Certification[] = [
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

export const getCertificationsByCategory = (category: string) => {
  return certifications.filter((cert) => cert.category === category);
};

export const getCertificationsByProvider = (provider: string) => {
  return certifications.filter((cert) => cert.provider === provider);
};

export const getCertificationById = (id: string) => {
  return certifications.find((cert) => cert.id === id);
};

export const searchCertifications = (query: string) => {
  const lowerQuery = query.toLowerCase();
  return certifications.filter(
    (cert) =>
      cert.name.toLowerCase().includes(lowerQuery) ||
      cert.provider.toLowerCase().includes(lowerQuery) ||
      cert.category.toLowerCase().includes(lowerQuery)
  );
};
