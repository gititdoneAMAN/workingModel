'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { 
  Award, 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  XCircle,
  Calendar,
  ExternalLink,
  Shield,
  AlertCircle,
} from 'lucide-react';
import { EmployeeCertification } from '@/types';

export default function CertificationsPage() {
  const [certifications, setCertifications] = useState<EmployeeCertification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  useEffect(() => {
    const fetchCertifications = async () => {
      try {
        const res = await fetch('/api/me/profile');
        if (!res.ok) {
          if (res.status === 401) {
            window.location.href = '/login';
            return;
          }
          throw new Error('Failed to fetch certifications');
        }
        const data = await res.json();
        setCertifications(data.certifications || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchCertifications();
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
        <h3 className="text-lg font-medium text-destructive">Error loading certifications</h3>
        <p className="text-muted-foreground">{error}</p>
        <Button variant="outline" className="mt-4" onClick={() => window.location.reload()}>
          Retry
        </Button>
      </div>
    );
  }

  const activeCerts = certifications.filter(c => c.status === 'active');
  const expiringCerts = certifications.filter(c => c.status === 'expiring_soon');
  const expiredCerts = certifications.filter(c => c.status === 'expired');

  const getDaysUntilExpiry = (expiryDate: string) => {
    const today = new Date();
    const expiry = new Date(expiryDate);
    return Math.ceil((expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  };

  const getExpiryProgress = (issueDate: string, expiryDate: string) => {
    const issue = new Date(issueDate);
    const expiry = new Date(expiryDate);
    const today = new Date();
    
    const totalDuration = expiry.getTime() - issue.getTime();
    const elapsed = today.getTime() - issue.getTime();
    
    return Math.min(100, Math.max(0, (elapsed / totalDuration) * 100));
  };

  const CertificationCard = ({ cert, showExpiry = true }: { cert: EmployeeCertification; showExpiry?: boolean }) => {
    const daysUntilExpiry = getDaysUntilExpiry(cert.expiryDate);
    const progress = getExpiryProgress(cert.issueDate, cert.expiryDate);
    
    return (
      <Card className="card-hover overflow-hidden">
        <div className={`h-1 ${
          cert.status === 'active' ? 'bg-green-500' :
          cert.status === 'expiring_soon' ? 'bg-yellow-500' :
          'bg-red-500'
        }`} />
        <CardContent className="pt-6">
          <div className="flex items-start gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-indigo-100 dark:bg-indigo-900/30 shrink-0">
              <Award className="h-7 w-7 text-indigo-600 dark:text-indigo-400" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-semibold text-base truncate">{cert.certificationName}</h3>
                  <p className="text-sm text-muted-foreground">{cert.provider}</p>
                </div>
                <Badge
                  variant={cert.status === 'expired' ? 'destructive' : cert.status === 'expiring_soon' ? 'outline' : 'secondary'}
                  className={cert.status === 'expiring_soon' ? 'text-yellow-600 border-yellow-600/30 bg-yellow-50 dark:bg-yellow-900/20 shrink-0' : 'shrink-0'}
                >
                  {cert.status === 'active' ? (
                    <><CheckCircle2 className="h-3 w-3 mr-1" /> Active</>
                  ) : cert.status === 'expiring_soon' ? (
                    <><AlertTriangle className="h-3 w-3 mr-1" /> Expiring</>
                  ) : (
                    <><XCircle className="h-3 w-3 mr-1" /> Expired</>
                  )}
                </Badge>
              </div>
              
              <div className="mt-4 space-y-3">
                <div className="flex items-center gap-4 text-sm">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span className="text-muted-foreground">Issued:</span>
                    <span className="font-medium">
                      {new Date(cert.issueDate).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <span className="text-muted-foreground">Expires:</span>
                    <span className={`font-medium ${
                      cert.status === 'expired' ? 'text-red-500' :
                      cert.status === 'expiring_soon' ? 'text-yellow-600' :
                      ''
                    }`}>
                      {new Date(cert.expiryDate).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </span>
                  </div>
                </div>

                {cert.credentialId && (
                  <div className="flex items-center gap-1.5 text-sm">
                    <Shield className="h-4 w-4 text-muted-foreground" />
                    <span className="text-muted-foreground">Credential ID:</span>
                    <span className="font-medium font-mono text-xs">{cert.credentialId}</span>
                    <ExternalLink className="h-3 w-3 text-muted-foreground cursor-pointer hover:text-primary" />
                  </div>
                )}

                {showExpiry && cert.status !== 'expired' && (
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">Validity Progress</span>
                      <span className={`font-medium ${
                        cert.status === 'expiring_soon' ? 'text-yellow-600' : 'text-muted-foreground'
                      }`}>
                        {daysUntilExpiry} days remaining
                      </span>
                    </div>
                    <Progress 
                      value={progress} 
                      className={`h-2 ${
                        cert.status === 'expiring_soon' ? '[&>*]:bg-yellow-500' : '[&>*]:bg-indigo-500'
                      }`}
                    />
                  </div>
                )}

                {cert.status === 'expired' && (
                  <div className="flex items-center gap-2 p-2 rounded-lg bg-red-50 dark:bg-red-900/20 text-sm">
                    <AlertTriangle className="h-4 w-4 text-red-500" />
                    <span className="text-red-700 dark:text-red-400">
                      Expired {Math.abs(daysUntilExpiry)} days ago. Consider renewing.
                    </span>
                  </div>
                )}

                {cert.status === 'expiring_soon' && (
                  <div className="flex items-center gap-2 p-2 rounded-lg bg-yellow-50 dark:bg-yellow-900/20 text-sm">
                    <Clock className="h-4 w-4 text-yellow-600" />
                    <span className="text-yellow-700 dark:text-yellow-400">
                      Expires in {daysUntilExpiry} days. Schedule renewal soon.
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Certifications</h1>
        <p className="text-muted-foreground mt-1">
          Track your professional certifications and their expiry dates
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="card-hover border-l-4 border-l-green-500">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-green-500" />
              Active
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600">{activeCerts.length}</div>
            <p className="text-xs text-muted-foreground mt-1">Valid certifications</p>
          </CardContent>
        </Card>

        <Card className="card-hover border-l-4 border-l-yellow-500">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-yellow-500" />
              Expiring Soon
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-yellow-600">{expiringCerts.length}</div>
            <p className="text-xs text-muted-foreground mt-1">Within 60 days</p>
          </CardContent>
        </Card>

        <Card className="card-hover border-l-4 border-l-red-500">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <XCircle className="h-4 w-4 text-red-500" />
              Expired
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-red-600">{expiredCerts.length}</div>
            <p className="text-xs text-muted-foreground mt-1">Need renewal</p>
          </CardContent>
        </Card>
      </div>

      {/* Certifications Tabs */}
      <Tabs defaultValue="all" className="w-full">
        <TabsList>
          <TabsTrigger value="all">All ({certifications.length})</TabsTrigger>
          <TabsTrigger value="active">Active ({activeCerts.length})</TabsTrigger>
          <TabsTrigger value="expiring">Expiring ({expiringCerts.length})</TabsTrigger>
          <TabsTrigger value="expired">Expired ({expiredCerts.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="mt-6">
          <ScrollArea className="h-[600px]">
            <div className="space-y-4 pr-4">
              {certifications.length === 0 ? (
                <Card>
                  <CardContent className="flex flex-col items-center justify-center py-12">
                    <Award className="h-12 w-12 text-muted-foreground mb-4" />
                    <p className="text-muted-foreground">No certifications added yet</p>
                  </CardContent>
                </Card>
              ) : (
                certifications.map((cert) => (
                  <CertificationCard key={cert.id} cert={cert} />
                ))
              )}
            </div>
          </ScrollArea>
        </TabsContent>

        <TabsContent value="active" className="mt-6">
          <ScrollArea className="h-[600px]">
            <div className="space-y-4 pr-4">
              {activeCerts.length === 0 ? (
                <Card>
                  <CardContent className="flex flex-col items-center justify-center py-12">
                    <CheckCircle2 className="h-12 w-12 text-muted-foreground mb-4" />
                    <p className="text-muted-foreground">No active certifications</p>
                  </CardContent>
                </Card>
              ) : (
                activeCerts.map((cert) => (
                  <CertificationCard key={cert.id} cert={cert} />
                ))
              )}
            </div>
          </ScrollArea>
        </TabsContent>

        <TabsContent value="expiring" className="mt-6">
          <ScrollArea className="h-[600px]">
            <div className="space-y-4 pr-4">
              {expiringCerts.length === 0 ? (
                <Card>
                  <CardContent className="flex flex-col items-center justify-center py-12">
                    <CheckCircle2 className="h-12 w-12 text-green-500 mb-4" />
                    <p className="text-muted-foreground">No certifications expiring soon!</p>
                  </CardContent>
                </Card>
              ) : (
                expiringCerts.map((cert) => (
                  <CertificationCard key={cert.id} cert={cert} />
                ))
              )}
            </div>
          </ScrollArea>
        </TabsContent>

        <TabsContent value="expired" className="mt-6">
          <ScrollArea className="h-[600px]">
            <div className="space-y-4 pr-4">
              {expiredCerts.length === 0 ? (
                <Card>
                  <CardContent className="flex flex-col items-center justify-center py-12">
                    <CheckCircle2 className="h-12 w-12 text-green-500 mb-4" />
                    <p className="text-muted-foreground">No expired certifications!</p>
                  </CardContent>
                </Card>
              ) : (
                expiredCerts.map((cert) => (
                  <CertificationCard key={cert.id} cert={cert} showExpiry={false} />
                ))
              )}
            </div>
          </ScrollArea>
        </TabsContent>
      </Tabs>
    </div>
  );
}
