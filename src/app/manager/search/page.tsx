'use client';

import React, { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Slider } from '@/components/ui/slider';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { 
  Search, 
  Filter, 
  X, 
  ChevronsUpDown, 
  Check,
  Users,
  Briefcase,
  Award,
  ChevronRight,
  RotateCcw,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { skills, skillCategories } from '@/data/skills';
import { certifications, certificationCategories } from '@/data/certifications';

interface Employee {
  id: string;
  name: string;
  email: string;
  avatar: string;
  department: string;
  title: string;
  yearsOfExperience: number;
  currentProject: string;
  skills: Array<{
    id: string;
    skillId: string;
    skillName: string;
    category: string;
    proficiencyLevel: string;
    yearsOfExperience: number;
  }>;
  certifications: Array<{
    id: string;
    certificationId: string;
    certificationName: string;
    provider: string;
    issueDate: string;
    expiryDate: string;
    credentialId: string;
    status: string;
  }>;
}

export default function SearchPage() {
  const [query, setQuery] = useState('');
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [selectedCerts, setSelectedCerts] = useState<string[]>([]);
  const [selectedDepartments, setSelectedDepartments] = useState<string[]>([]);
  const [experienceRange, setExperienceRange] = useState<[number, number]>([0, 15]);
  
  const [skillsOpen, setSkillsOpen] = useState(false);
  const [certsOpen, setCertsOpen] = useState(false);
  const [deptsOpen, setDeptsOpen] = useState(false);
  
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [departments, setDepartments] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch employees from API when filters change
  useEffect(() => {
    const fetchEmployees = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (query) params.set('query', query);
        if (selectedSkills.length > 0) params.set('skills', selectedSkills.join(','));
        if (selectedCerts.length > 0) params.set('certifications', selectedCerts.join(','));
        if (selectedDepartments.length > 0) params.set('departments', selectedDepartments.join(','));
        if (experienceRange[0] > 0) params.set('experienceMin', experienceRange[0].toString());
        if (experienceRange[1] < 15) params.set('experienceMax', experienceRange[1].toString());

        const res = await fetch(`/api/employees/search?${params.toString()}`);
        if (!res.ok) {
          if (res.status === 401) {
            window.location.href = '/login';
            return;
          }
          throw new Error('Failed to fetch');
        }
        const data = await res.json();
        setEmployees(data.employees || []);
        if (data.departments) {
          setDepartments(data.departments);
        }
      } catch (error) {
        console.error('Failed to fetch employees:', error);
      } finally {
        setLoading(false);
      }
    };

    // Debounce the search
    const timeoutId = setTimeout(fetchEmployees, 300);
    return () => clearTimeout(timeoutId);
  }, [query, selectedSkills, selectedCerts, selectedDepartments, experienceRange]);

  const filteredEmployees = employees;

  const hasActiveFilters = 
    query || 
    selectedSkills.length > 0 || 
    selectedCerts.length > 0 || 
    selectedDepartments.length > 0 || 
    experienceRange[0] > 0 || 
    experienceRange[1] < 15;

  const clearAllFilters = () => {
    setQuery('');
    setSelectedSkills([]);
    setSelectedCerts([]);
    setSelectedDepartments([]);
    setExperienceRange([0, 15]);
  };

  const toggleSkill = (skillId: string) => {
    setSelectedSkills(prev => 
      prev.includes(skillId) 
        ? prev.filter(id => id !== skillId)
        : [...prev, skillId]
    );
  };

  const toggleCert = (certId: string) => {
    setSelectedCerts(prev => 
      prev.includes(certId) 
        ? prev.filter(id => id !== certId)
        : [...prev, certId]
    );
  };

  const toggleDepartment = (dept: string) => {
    setSelectedDepartments(prev => 
      prev.includes(dept) 
        ? prev.filter(d => d !== dept)
        : [...prev, dept]
    );
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const EmployeeCard = ({ employee }: { employee: Employee }) => (
    <Link href={`/manager/employees/${employee.id}`}>
      <Card className="card-hover cursor-pointer">
        <CardContent className="pt-6">
          <div className="flex items-start gap-4">
            <Avatar className="h-14 w-14 border-2 border-primary/20">
              <AvatarImage src={employee.avatar} alt={employee.name} />
              <AvatarFallback className="bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300 text-lg">
                {getInitials(employee.name)}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-semibold text-base">{employee.name}</h3>
                  <p className="text-sm text-muted-foreground">{employee.title}</p>
                </div>
                <ChevronRight className="h-5 w-5 text-muted-foreground shrink-0" />
              </div>
              
              <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Briefcase className="h-3 w-3" />
                  {employee.department}
                </span>
                <span>{employee.yearsOfExperience} years exp.</span>
              </div>

              {/* Skills Preview */}
              <div className="mt-3">
                <div className="flex flex-wrap gap-1">
                  {employee.skills.slice(0, 4).map((skill) => (
                    <Badge 
                      key={skill.id} 
                      variant="secondary" 
                      className={cn(
                        "text-xs",
                        selectedSkills.includes(skill.skillId) && "bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300"
                      )}
                    >
                      {skill.skillName}
                    </Badge>
                  ))}
                  {employee.skills.length > 4 && (
                    <Badge variant="outline" className="text-xs">
                      +{employee.skills.length - 4} more
                    </Badge>
                  )}
                </div>
              </div>

              {/* Certifications Preview */}
              {employee.certifications.length > 0 && (
                <div className="mt-2 flex items-center gap-1">
                  <Award className="h-3 w-3 text-indigo-500" />
                  <span className="text-xs text-muted-foreground">
                    {employee.certifications.filter(c => c.status === 'active').length} active certifications
                  </span>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Find Talent</h1>
        <p className="text-muted-foreground mt-1">
          Search for employees by skills, certifications, and experience
        </p>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Filter className="h-5 w-5 text-indigo-500" />
              <CardTitle>Search Filters</CardTitle>
            </div>
            {hasActiveFilters && (
              <Button variant="ghost" size="sm" onClick={clearAllFilters} className="gap-2">
                <RotateCcw className="h-4 w-4" />
                Clear All
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Search Input */}
          <div className="space-y-2">
            <Label>Search by Name, Title, or Email</Label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Type to search..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {/* Skills Filter */}
            <div className="space-y-2">
              <Label>Skills</Label>
              <Popover open={skillsOpen} onOpenChange={setSkillsOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    className="w-full justify-between"
                  >
                    {selectedSkills.length > 0
                      ? `${selectedSkills.length} selected`
                      : "Select skills..."}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[300px] p-0">
                  <Command>
                    <CommandInput placeholder="Search skills..." />
                    <CommandList>
                      <CommandEmpty>No skill found.</CommandEmpty>
                      {skillCategories.slice(0, 5).map((category) => (
                        <CommandGroup key={category} heading={category}>
                          {skills
                            .filter((s) => s.category === category)
                            .slice(0, 5)
                            .map((skill) => (
                              <CommandItem
                                key={skill.id}
                                value={skill.name}
                                onSelect={() => toggleSkill(skill.id)}
                              >
                                <Check
                                  className={cn(
                                    "mr-2 h-4 w-4",
                                    selectedSkills.includes(skill.id) ? "opacity-100" : "opacity-0"
                                  )}
                                />
                                {skill.name}
                              </CommandItem>
                            ))}
                        </CommandGroup>
                      ))}
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
            </div>

            {/* Certifications Filter */}
            <div className="space-y-2">
              <Label>Certifications</Label>
              <Popover open={certsOpen} onOpenChange={setCertsOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    className="w-full justify-between"
                  >
                    {selectedCerts.length > 0
                      ? `${selectedCerts.length} selected`
                      : "Select certifications..."}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[350px] p-0">
                  <Command>
                    <CommandInput placeholder="Search certifications..." />
                    <CommandList>
                      <CommandEmpty>No certification found.</CommandEmpty>
                      {certificationCategories.slice(0, 4).map((category) => (
                        <CommandGroup key={category} heading={category}>
                          {certifications
                            .filter((c) => c.category === category)
                            .slice(0, 4)
                            .map((cert) => (
                              <CommandItem
                                key={cert.id}
                                value={cert.name}
                                onSelect={() => toggleCert(cert.id)}
                              >
                                <Check
                                  className={cn(
                                    "mr-2 h-4 w-4",
                                    selectedCerts.includes(cert.id) ? "opacity-100" : "opacity-0"
                                  )}
                                />
                                <div className="flex flex-col">
                                  <span className="text-sm">{cert.name}</span>
                                  <span className="text-xs text-muted-foreground">{cert.provider}</span>
                                </div>
                              </CommandItem>
                            ))}
                        </CommandGroup>
                      ))}
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
            </div>

            {/* Department Filter */}
            <div className="space-y-2">
              <Label>Department</Label>
              <Popover open={deptsOpen} onOpenChange={setDeptsOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    className="w-full justify-between"
                  >
                    {selectedDepartments.length > 0
                      ? `${selectedDepartments.length} selected`
                      : "Select departments..."}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[200px] p-0">
                  <Command>
                    <CommandInput placeholder="Search..." />
                    <CommandList>
                      <CommandEmpty>No department found.</CommandEmpty>
                      <CommandGroup>
                        {departments.map((dept) => (
                          <CommandItem
                            key={dept}
                            value={dept}
                            onSelect={() => toggleDepartment(dept)}
                          >
                            <Check
                              className={cn(
                                "mr-2 h-4 w-4",
                                selectedDepartments.includes(dept) ? "opacity-100" : "opacity-0"
                              )}
                            />
                            {dept}
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
            </div>

            {/* Experience Range */}
            <div className="space-y-2">
              <Label>Experience: {experienceRange[0]} - {experienceRange[1]}+ years</Label>
              <div className="pt-2 px-1">
                <Slider
                  value={experienceRange}
                  onValueChange={(value) => setExperienceRange(value as [number, number])}
                  max={15}
                  min={0}
                  step={1}
                  className="w-full"
                />
              </div>
            </div>
          </div>

          {/* Active Filters Display */}
          {hasActiveFilters && (
            <>
              <Separator />
              <div className="flex flex-wrap gap-2">
                {selectedSkills.map((skillId) => {
                  const skill = skills.find(s => s.id === skillId);
                  return skill ? (
                    <Badge key={skillId} variant="secondary" className="gap-1">
                      {skill.name}
                      <X 
                        className="h-3 w-3 cursor-pointer" 
                        onClick={() => toggleSkill(skillId)} 
                      />
                    </Badge>
                  ) : null;
                })}
                {selectedCerts.map((certId) => {
                  const cert = certifications.find(c => c.id === certId);
                  return cert ? (
                    <Badge key={certId} variant="secondary" className="gap-1">
                      {cert.name}
                      <X 
                        className="h-3 w-3 cursor-pointer" 
                        onClick={() => toggleCert(certId)} 
                      />
                    </Badge>
                  ) : null;
                })}
                {selectedDepartments.map((dept) => (
                  <Badge key={dept} variant="secondary" className="gap-1">
                    {dept}
                    <X 
                      className="h-3 w-3 cursor-pointer" 
                      onClick={() => toggleDepartment(dept)} 
                    />
                  </Badge>
                ))}
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Results */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-indigo-500" />
            <h2 className="text-lg font-semibold">
              {filteredEmployees.length} {filteredEmployees.length === 1 ? 'Employee' : 'Employees'} Found
            </h2>
          </div>
        </div>

        {filteredEmployees.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Search className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium mb-2">No employees found</h3>
              <p className="text-sm text-muted-foreground text-center max-w-md">
                Try adjusting your search filters or clearing some criteria to see more results.
              </p>
              {hasActiveFilters && (
                <Button variant="outline" className="mt-4" onClick={clearAllFilters}>
                  Clear All Filters
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <ScrollArea className="h-[600px]">
            <div className="grid gap-4 md:grid-cols-2 pr-4">
              {filteredEmployees.map((employee) => (
                <EmployeeCard key={employee.id} employee={employee} />
              ))}
            </div>
          </ScrollArea>
        )}
      </div>
    </div>
  );
}
