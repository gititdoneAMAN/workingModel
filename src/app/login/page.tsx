'use client';

import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Shield, Lock, ArrowRight, Sparkles } from 'lucide-react';

export default function LoginPage() {
  const { login, isLoading } = useAuth();

  const handleLogin = async () => {
    try {
      await login();
    } catch (error) {
      console.error('Login failed:', error);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-background via-background to-indigo-50/30 dark:to-indigo-950/20 relative overflow-hidden">
      {/* Background decorations */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-indigo-400/20 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-indigo-600/20 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-indigo-500/5 rounded-full blur-3xl" />
      </div>

      {/* Content */}
      <div className="relative z-10 w-full max-w-md px-4">
        {/* Logo & Title */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center mb-6">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-indigo-700 shadow-xl shadow-indigo-500/30">
              <Shield className="h-8 w-8 text-white" />
            </div>
          </div>
          <h1 className="text-4xl font-bold tracking-tight mb-3">
            <span className="gradient-text">TalentFinder</span>
          </h1>
          <p className="text-lg text-muted-foreground">
            Internal Talent Discovery Platform
          </p>
        </div>

        {/* Login Card */}
        <Card className="relative overflow-hidden border-2 transition-all duration-300 hover:border-indigo-400 hover:shadow-xl hover:shadow-indigo-500/10 cursor-pointer group card-hover">
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          <CardHeader className="relative text-center pb-2">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-100 dark:bg-indigo-900/30 mb-4">
              <Lock className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
            </div>
            <CardTitle className="text-xl">Enterprise Login</CardTitle>
            <CardDescription>
              Sign in with your organization credentials to access the platform
            </CardDescription>
          </CardHeader>
          <CardContent className="relative pt-6">
            <Button
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-500/25 h-11"
              onClick={handleLogin}
              disabled={isLoading}
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Connecting to SSO...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  Sign in with Keycloak
                  <ArrowRight className="h-4 w-4" />
                </span>
              )}
            </Button>
          </CardContent>
          <div className="absolute top-4 right-4">
            <Sparkles className="h-5 w-5 text-indigo-400 opacity-0 group-hover:opacity-100 transition-opacity" />
          </div>
        </Card>

        {/* Footer */}
        <div className="text-center mt-10">
          <p className="text-sm text-muted-foreground">
            Secured by <span className="font-semibold text-indigo-600 dark:text-indigo-400">Keycloak</span> Authentication
          </p>
        </div>
      </div>
    </div>
  );
}
