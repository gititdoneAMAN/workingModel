'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/AuthContext';
import {
  LayoutDashboard,
  User,
  Award,
  Calendar,
  Search,
  Users,
  ChevronLeft,
  ChevronRight,
  Shield,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

interface NavItem {
  title: string;
  href: string;
  icon: React.ReactNode;
}

const employeeNavItems: NavItem[] = [
  {
    title: 'Dashboard',
    href: '/employee/dashboard',
    icon: <LayoutDashboard className="h-5 w-5" />,
  },
  {
    title: 'My Profile',
    href: '/employee/profile',
    icon: <User className="h-5 w-5" />,
  },
  {
    title: 'Certifications',
    href: '/employee/certifications',
    icon: <Award className="h-5 w-5" />,
  },
  {
    title: 'Work Log',
    href: '/employee/worklog',
    icon: <Calendar className="h-5 w-5" />,
  },
];

const managerNavItems: NavItem[] = [
  {
    title: 'Dashboard',
    href: '/manager/dashboard',
    icon: <LayoutDashboard className="h-5 w-5" />,
  },
  {
    title: 'Find Talent',
    href: '/manager/search',
    icon: <Search className="h-5 w-5" />,
  },
  {
    title: 'All Employees',
    href: '/manager/employees',
    icon: <Users className="h-5 w-5" />,
  },
];

export function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const pathname = usePathname();
  const { user } = useAuth();

  const navItems = user?.role === 'manager' ? managerNavItems : employeeNavItems;

  return (
    <TooltipProvider delayDuration={0}>
      <aside
        className={cn(
          'fixed left-0 top-0 z-40 h-screen border-r border-border bg-sidebar transition-all duration-300 ease-in-out',
          collapsed ? 'w-[70px]' : 'w-[260px]'
        )}
      >
        <div className="flex h-full flex-col">
          {/* Logo Section */}
          <div className={cn(
            'flex h-16 items-center border-b border-border px-4',
            collapsed ? 'justify-center' : 'justify-between'
          )}>
            {!collapsed && (
              <Link href="/" className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
                  <Shield className="h-5 w-5 text-primary-foreground" />
                </div>
                <div className="flex flex-col">
                  <span className="text-lg font-bold gradient-text">TalentFinder</span>
                </div>
              </Link>
            )}
            {collapsed && (
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
                <Shield className="h-5 w-5 text-primary-foreground" />
              </div>
            )}
          </div>

          {/* Navigation */}
          <ScrollArea className="flex-1 px-3 py-4">
            <nav className="space-y-1">
              {navItems.map((item) => {
                const isActive = pathname === item.href;
                
                if (collapsed) {
                  return (
                    <Tooltip key={item.href}>
                      <TooltipTrigger asChild>
                        <Link href={item.href}>
                          <div
                            className={cn(
                              'flex h-11 w-11 items-center justify-center rounded-lg transition-all duration-200',
                              isActive
                                ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/25'
                                : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                            )}
                          >
                            {item.icon}
                          </div>
                        </Link>
                      </TooltipTrigger>
                      <TooltipContent side="right" className="font-medium">
                        {item.title}
                      </TooltipContent>
                    </Tooltip>
                  );
                }

                return (
                  <Link key={item.href} href={item.href}>
                    <div
                      className={cn(
                        'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200',
                        isActive
                          ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/25'
                          : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                      )}
                    >
                      {item.icon}
                      <span>{item.title}</span>
                    </div>
                  </Link>
                );
              })}
            </nav>
          </ScrollArea>

          {/* Role Badge */}
          <div className="px-3 py-2">
            <Separator className="mb-3" />
            {!collapsed && user && (
              <div className="rounded-lg bg-accent/50 p-3">
                <div className="flex items-center gap-2">
                  <div className={cn(
                    'flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold',
                    user.role === 'manager' 
                      ? 'bg-indigo-600 text-white' 
                      : 'bg-indigo-400 text-white'
                  )}>
                    {user.role === 'manager' ? 'M' : 'E'}
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xs font-medium capitalize">{user.role}</span>
                    <span className="text-xs text-muted-foreground">Access Level</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Toggle Button */}
          <div className="border-t border-border p-3">
            <Button
              variant="ghost"
              size="sm"
              className={cn(
                'w-full justify-center',
                !collapsed && 'justify-start'
              )}
              onClick={onToggle}
            >
              {collapsed ? (
                <ChevronRight className="h-4 w-4" />
              ) : (
                <>
                  <ChevronLeft className="h-4 w-4 mr-2" />
                  <span>Collapse</span>
                </>
              )}
            </Button>
          </div>
        </div>
      </aside>
    </TooltipProvider>
  );
}
