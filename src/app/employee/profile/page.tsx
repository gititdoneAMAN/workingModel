'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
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
  User,
  Mail,
  Phone,
  MapPin,
  Briefcase,
  Calendar,
  Edit2,
  Plus,
  X,
  Check,
  ChevronsUpDown,
  Trash2,
  Award,
  BookOpen,
  AlertCircle,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { skills, skillCategories } from '@/data/skills';
import { certifications, certificationCategories } from '@/data/certifications';
import { EmployeeSkill, EmployeeCertification } from '@/types';

export default function ProfilePage() {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [employeeSkills, setEmployeeSkills] = useState<EmployeeSkill[]>([]);
  const [employeeCerts, setEmployeeCerts] = useState<EmployeeCertification[]>([]);

  // Dialog states
  const [skillDialogOpen, setSkillDialogOpen] = useState(false);
  const [certDialogOpen, setCertDialogOpen] = useState(false);

  // Form states
  const [selectedSkill, setSelectedSkill] = useState('');
  const [skillProficiency, setSkillProficiency] = useState<string>('intermediate');
  const [skillExperience, setSkillExperience] = useState('1');

  const [selectedCert, setSelectedCert] = useState('');
  const [certIssueDate, setCertIssueDate] = useState('');
  const [certExpiryDate, setCertExpiryDate] = useState('');
  const [certCredentialId, setCertCredentialId] = useState('');

  const [skillComboOpen, setSkillComboOpen] = useState(false);
  const [certComboOpen, setCertComboOpen] = useState(false);

  // Edit profile states
  const [editProfileDialogOpen, setEditProfileDialogOpen] = useState(false);
  const [editDepartment, setEditDepartment] = useState('');
  const [editTitle, setEditTitle] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editLocation, setEditLocation] = useState('');
  const [editBio, setEditBio] = useState('');
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await fetch('/api/me/profile');
        if (!res.ok) {
          if (res.status === 401) {
            window.location.href = '/login';
            return;
          }
          throw new Error('Failed to fetch profile');
        }
        const data = await res.json();
        setProfile(data);
        setEmployeeSkills(data.skills || []);
        setEmployeeCerts(data.certifications || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] text-center">
        <AlertCircle className="h-12 w-12 text-destructive mb-4" />
        <h3 className="text-lg font-medium text-destructive">Error loading profile</h3>
        <p className="text-muted-foreground">{error}</p>
        <Button variant="outline" className="mt-4" onClick={() => window.location.reload()}>
          Retry
        </Button>
      </div>
    );
  }

  const getInitials = (name: string) => {
    if (!name) return 'U';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const openEditProfileDialog = () => {
    // Populate form with current values
    setEditDepartment(profile?.department || '');
    setEditTitle(profile?.title || '');
    setEditPhone(profile?.phone || '');
    setEditLocation(profile?.location || '');
    setEditBio(profile?.bio || '');
    setEditProfileDialogOpen(true);
  };

  const handleSaveProfile = async () => {
    setIsSavingProfile(true);
    try {
      const response = await fetch('/api/me/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          department: editDepartment,
          title: editTitle,
          phone: editPhone,
          location: editLocation,
          bio: editBio,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to update profile');
      }

      // Update local profile state
      setProfile({
        ...profile,
        department: editDepartment,
        title: editTitle,
        phone: editPhone,
        location: editLocation,
        bio: editBio,
      });

      setEditProfileDialogOpen(false);
      toast.success('Profile updated successfully!');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to update profile');
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleAddSkill = async () => {
    if (!selectedSkill) {
      toast.error('Please select a skill');
      return;
    }

    const skillData = skills.find(s => s.id === selectedSkill);
    if (!skillData) return;

    try {
      const response = await fetch('/api/me/skills', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          skillId: selectedSkill,
          proficiencyLevel: skillProficiency,
          yearsOfExperience: parseInt(skillExperience) || 1,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to add skill');
      }

      const data = await response.json();
      
      setEmployeeSkills([...employeeSkills, data.skill]);
      setSkillDialogOpen(false);
      setSelectedSkill('');
      setSkillProficiency('intermediate');
      setSkillExperience('1');
      toast.success('Skill added successfully!');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to add skill');
    }
  };

  const handleRemoveSkill = async (skillId: string) => {
    try {
      const response = await fetch(`/api/me/skills?id=${skillId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to remove skill');
      }

      setEmployeeSkills(employeeSkills.filter(s => s.id !== skillId));
      toast.success('Skill removed');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to remove skill');
    }
  };

  const handleAddCertification = async () => {
    if (!selectedCert || !certIssueDate || !certExpiryDate) {
      toast.error('Please fill in all required fields');
      return;
    }

    const certData = certifications.find(c => c.id === selectedCert);
    if (!certData) return;

    try {
      const response = await fetch('/api/me/certifications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          certificationId: selectedCert,
          issueDate: certIssueDate,
          expiryDate: certExpiryDate,
          credentialId: certCredentialId || null,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to add certification');
      }

      const data = await response.json();
      
      setEmployeeCerts([...employeeCerts, data.certification]);
      setCertDialogOpen(false);
      setSelectedCert('');
      setCertIssueDate('');
      setCertExpiryDate('');
      setCertCredentialId('');
      toast.success('Certification added successfully!');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to add certification');
    }
  };

  const handleRemoveCertification = async (certId: string) => {
    try {
      const response = await fetch(`/api/me/certifications?id=${certId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to remove certification');
      }

      setEmployeeCerts(employeeCerts.filter(c => c.id !== certId));
      toast.success('Certification removed');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to remove certification');
    }
  };

  const getProficiencyColor = (level: string) => {
    switch (level) {
      case 'expert': return 'bg-indigo-600 text-white';
      case 'advanced': return 'bg-indigo-500 text-white';
      case 'intermediate': return 'bg-indigo-400 text-white';
      case 'beginner': return 'bg-indigo-300 text-indigo-900';
      default: return 'bg-gray-200 text-gray-800';
    }
  };

  // Filter out already added skills
  const availableSkills = skills.filter(
    s => !employeeSkills.some(es => es.skillId === s.id)
  );

  // Filter out already added certifications
  const availableCerts = certifications.filter(
    c => !employeeCerts.some(ec => ec.certificationId === c.id)
  );

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">My Profile</h1>
          <p className="text-muted-foreground mt-1">
            Manage your skills, certifications, and personal information
          </p>
        </div>
        <Dialog open={editProfileDialogOpen} onOpenChange={setEditProfileDialogOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" className="gap-2" onClick={openEditProfileDialog}>
              <Edit2 className="h-4 w-4" />
              Edit Profile
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Edit Profile</DialogTitle>
              <DialogDescription>
                Update your professional information
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="edit-department">Department</Label>
                <Input
                  id="edit-department"
                  placeholder="e.g., Engineering"
                  value={editDepartment}
                  onChange={(e) => setEditDepartment(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-title">Job Title</Label>
                <Input
                  id="edit-title"
                  placeholder="e.g., Senior Software Engineer"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-phone">Phone</Label>
                <Input
                  id="edit-phone"
                  placeholder="e.g., +91 98765 43210"
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-location">Location</Label>
                <Input
                  id="edit-location"
                  placeholder="e.g., Bangalore, India"
                  value={editLocation}
                  onChange={(e) => setEditLocation(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-bio">Bio</Label>
                <textarea
                  id="edit-bio"
                  className="flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  placeholder="Tell us about yourself..."
                  value={editBio}
                  onChange={(e) => setEditBio(e.target.value)}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setEditProfileDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleSaveProfile} disabled={isSavingProfile}>
                {isSavingProfile ? 'Saving...' : 'Save Changes'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* New User Notice */}
      {profile?.isNewUser && (
        <Card className="border-yellow-500/50 bg-yellow-50 dark:bg-yellow-900/10">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-yellow-600 mt-0.5" />
              <div>
                <h3 className="font-medium text-yellow-800 dark:text-yellow-200">Welcome, new user!</h3>
                <p className="text-sm text-yellow-700 dark:text-yellow-300 mt-1">
                  Your profile is empty. Start by adding your skills and certifications below.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Profile Info Card */}
      <Card className="card-hover">
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-6">
            {/* Avatar */}
            <div className="flex flex-col items-center">
              <Avatar className="h-24 w-24 border-4 border-primary/20">
                <AvatarImage src={profile?.avatar} alt={profile?.name} />
                <AvatarFallback className="text-2xl bg-primary text-primary-foreground">
                  {getInitials(profile?.name || '')}
                </AvatarFallback>
              </Avatar>
              <Button variant="link" size="sm" className="mt-2">
                Change Photo
              </Button>
            </div>

            {/* Info Grid */}
            <div className="flex-1 grid gap-4 sm:grid-cols-2">
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">Full Name</Label>
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">{profile?.name || 'Not set'}</span>
                </div>
              </div>

              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">Email</Label>
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">{profile?.email || 'Not set'}</span>
                </div>
              </div>

              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">Phone</Label>
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">{profile?.phone || 'Not set'}</span>
                </div>
              </div>

              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">Location</Label>
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">{profile?.location || 'Not set'}</span>
                </div>
              </div>

              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">Department</Label>
                <div className="flex items-center gap-2">
                  <Briefcase className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">{profile?.department || 'Not set'}</span>
                </div>
              </div>

              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">Title</Label>
                <div className="flex items-center gap-2">
                  <Briefcase className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">{profile?.title || 'Not set'}</span>
                </div>
              </div>

              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">Join Date</Label>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">
                    {profile?.joinDate
                      ? new Date(profile.joinDate).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })
                      : 'Not set'}
                  </span>
                </div>
              </div>

              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">Experience</Label>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">{profile?.yearsOfExperience || 0} years</span>
                </div>
              </div>
            </div>
          </div>

          {profile?.bio && (
            <>
              <Separator className="my-6" />
              <div>
                <Label className="text-xs text-muted-foreground">About</Label>
                <p className="mt-1 text-sm">{profile.bio}</p>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Skills Section */}
      <Card className="card-hover">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-indigo-500" />
              Skills ({employeeSkills.length})
            </CardTitle>
            <CardDescription>
              Your technical and professional skills
            </CardDescription>
          </div>
          <Dialog open={skillDialogOpen} onOpenChange={setSkillDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="gap-2">
                <Plus className="h-4 w-4" />
                Add Skill
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New Skill</DialogTitle>
                <DialogDescription>
                  Select a skill from the dropdown and set your proficiency level
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                {/* Skill Selector */}
                <div className="space-y-2">
                  <Label>Skill</Label>
                  <Popover open={skillComboOpen} onOpenChange={setSkillComboOpen}>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        role="combobox"
                        aria-expanded={skillComboOpen}
                        className="w-full justify-between"
                      >
                        {selectedSkill
                          ? skills.find((s) => s.id === selectedSkill)?.name
                          : "Select skill..."}
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-full p-0">
                      <Command>
                        <CommandInput placeholder="Search skill..." />
                        <CommandList>
                          <CommandEmpty>No skill found.</CommandEmpty>
                          {skillCategories.map((category) => (
                            <CommandGroup key={category} heading={category}>
                              {availableSkills
                                .filter((s) => s.category === category)
                                .map((skill) => (
                                  <CommandItem
                                    key={skill.id}
                                    value={skill.name}
                                    onSelect={() => {
                                      setSelectedSkill(skill.id);
                                      setSkillComboOpen(false);
                                    }}
                                  >
                                    <Check
                                      className={cn(
                                        "mr-2 h-4 w-4",
                                        selectedSkill === skill.id ? "opacity-100" : "opacity-0"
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

                {/* Proficiency Level */}
                <div className="space-y-2">
                  <Label>Proficiency Level</Label>
                  <Select value={skillProficiency} onValueChange={setSkillProficiency}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select level" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="beginner">Beginner</SelectItem>
                      <SelectItem value="intermediate">Intermediate</SelectItem>
                      <SelectItem value="advanced">Advanced</SelectItem>
                      <SelectItem value="expert">Expert</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Years of Experience */}
                <div className="space-y-2">
                  <Label>Years of Experience</Label>
                  <Input
                    type="number"
                    min="0"
                    max="50"
                    value={skillExperience}
                    onChange={(e) => setSkillExperience(e.target.value)}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setSkillDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleAddSkill}>Add Skill</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </CardHeader>
        <CardContent>
          {employeeSkills.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <BookOpen className="h-12 w-12 mx-auto mb-3 opacity-50" />
              <p>No skills added yet. Click "Add Skill" to get started.</p>
            </div>
          ) : (
            <ScrollArea className="h-[300px]">
              {skillCategories.map((category) => {
                const categorySkills = employeeSkills.filter(s => s.category === category);
                if (categorySkills.length === 0) return null;

                return (
                  <div key={category} className="mb-4">
                    <h4 className="text-sm font-medium text-muted-foreground mb-2">{category}</h4>
                    <div className="flex flex-wrap gap-2">
                      {categorySkills.map((skill) => (
                        <div
                          key={skill.id}
                          className="group flex items-center gap-2 rounded-lg border bg-card p-2 pr-3 transition-colors hover:bg-accent"
                        >
                          <Badge className={cn("text-xs", getProficiencyColor(skill.proficiencyLevel))}>
                            {skill.proficiencyLevel}
                          </Badge>
                          <span className="text-sm font-medium">{skill.skillName}</span>
                          <span className="text-xs text-muted-foreground">({skill.yearsOfExperience}y)</span>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                            onClick={() => handleRemoveSkill(skill.id)}
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </ScrollArea>
          )}
        </CardContent>
      </Card>

      {/* Certifications Section */}
      <Card className="card-hover">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Award className="h-5 w-5 text-indigo-500" />
              Certifications ({employeeCerts.length})
            </CardTitle>
            <CardDescription>
              Your professional certifications and credentials
            </CardDescription>
          </div>
          <Dialog open={certDialogOpen} onOpenChange={setCertDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="gap-2">
                <Plus className="h-4 w-4" />
                Add Certification
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New Certification</DialogTitle>
                <DialogDescription>
                  Select a certification and enter the relevant dates
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                {/* Certification Selector */}
                <div className="space-y-2">
                  <Label>Certification</Label>
                  <Popover open={certComboOpen} onOpenChange={setCertComboOpen}>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        role="combobox"
                        aria-expanded={certComboOpen}
                        className="w-full justify-between"
                      >
                        {selectedCert
                          ? certifications.find((c) => c.id === selectedCert)?.name
                          : "Select certification..."}
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-full p-0">
                      <Command>
                        <CommandInput placeholder="Search certification..." />
                        <CommandList>
                          <CommandEmpty>No certification found.</CommandEmpty>
                          {certificationCategories.map((category) => (
                            <CommandGroup key={category} heading={category}>
                              {availableCerts
                                .filter((c) => c.category === category)
                                .map((cert) => (
                                  <CommandItem
                                    key={cert.id}
                                    value={cert.name}
                                    onSelect={() => {
                                      setSelectedCert(cert.id);
                                      setCertComboOpen(false);
                                    }}
                                  >
                                    <Check
                                      className={cn(
                                        "mr-2 h-4 w-4",
                                        selectedCert === cert.id ? "opacity-100" : "opacity-0"
                                      )}
                                    />
                                    <div className="flex flex-col">
                                      <span>{cert.name}</span>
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

                {/* Issue Date */}
                <div className="space-y-2">
                  <Label>Issue Date</Label>
                  <Input
                    type="date"
                    value={certIssueDate}
                    onChange={(e) => setCertIssueDate(e.target.value)}
                  />
                </div>

                {/* Expiry Date */}
                <div className="space-y-2">
                  <Label>Expiry Date</Label>
                  <Input
                    type="date"
                    value={certExpiryDate}
                    onChange={(e) => setCertExpiryDate(e.target.value)}
                  />
                </div>

                {/* Credential ID */}
                <div className="space-y-2">
                  <Label>Credential ID (Optional)</Label>
                  <Input
                    placeholder="e.g., AWS-SAA-123456"
                    value={certCredentialId}
                    onChange={(e) => setCertCredentialId(e.target.value)}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setCertDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleAddCertification}>Add Certification</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </CardHeader>
        <CardContent>
          {employeeCerts.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Award className="h-12 w-12 mx-auto mb-3 opacity-50" />
              <p>No certifications added yet. Click "Add Certification" to get started.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {employeeCerts.map((cert) => (
                <div
                  key={cert.id}
                  className="group flex items-center justify-between p-4 rounded-lg border bg-card transition-colors hover:bg-accent"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-indigo-100 dark:bg-indigo-900/30">
                      <Award className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
                    </div>
                    <div>
                      <p className="font-medium">{cert.certificationName}</p>
                      <p className="text-sm text-muted-foreground">{cert.provider}</p>
                      <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                        <span>Issued: {new Date(cert.issueDate).toLocaleDateString()}</span>
                        <span>•</span>
                        <span>Expires: {new Date(cert.expiryDate).toLocaleDateString()}</span>
                        {cert.credentialId && (
                          <>
                            <span>•</span>
                            <span>ID: {cert.credentialId}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge
                      variant={cert.status === 'expired' ? 'destructive' : cert.status === 'expiring_soon' ? 'outline' : 'secondary'}
                      className={cert.status === 'expiring_soon' ? 'text-yellow-600 border-yellow-600/30 bg-yellow-50 dark:bg-yellow-900/20' : ''}
                    >
                      {cert.status === 'active' ? 'Active' : cert.status === 'expiring_soon' ? 'Expiring Soon' : 'Expired'}
                    </Badge>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={() => handleRemoveCertification(cert.id)}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
