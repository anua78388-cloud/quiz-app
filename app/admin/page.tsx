import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { FolderOpen, FileQuestion, Users, Trophy } from 'lucide-react'
import Link from 'next/link'

export default async function AdminDashboard() {
  const supabase = await createClient()

  const [
    { count: categoriesCount },
    { count: quizzesCount },
    { count: questionsCount },
    { count: attemptsCount }
  ] = await Promise.all([
    supabase.from('categories').select('*', { count: 'exact', head: true }),
    supabase.from('quizzes').select('*', { count: 'exact', head: true }),
    supabase.from('questions').select('*', { count: 'exact', head: true }),
    supabase.from('quiz_attempts').select('*', { count: 'exact', head: true }),
  ])

  const stats = [
    { 
      label: 'Categories', 
      value: categoriesCount ?? 0, 
      icon: FolderOpen, 
      href: '/admin/categories',
      color: 'text-primary'
    },
    { 
      label: 'Quizzes', 
      value: quizzesCount ?? 0, 
      icon: FileQuestion, 
      href: '/admin/quizzes',
      color: 'text-accent'
    },
    { 
      label: 'Questions', 
      value: questionsCount ?? 0, 
      icon: Users, 
      href: '/admin/quizzes',
      color: 'text-primary'
    },
    { 
      label: 'Quiz Attempts', 
      value: attemptsCount ?? 0, 
      icon: Trophy, 
      href: '/admin/leaderboard',
      color: 'text-accent'
    },
  ]

  return (
    <div className="p-6 md:p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground mt-1">
          Welcome to the QUIZ.IO admin panel
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Link key={stat.label} href={stat.href}>
            <Card className="hover:bg-muted/50 transition-colors cursor-pointer">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {stat.label}
                </CardTitle>
                <stat.icon className={`h-5 w-5 ${stat.color}`} />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{stat.value}</div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Common tasks you might want to do</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-2">
            <Link 
              href="/admin/categories" 
              className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted transition-colors"
            >
              <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <FolderOpen className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="font-medium">Create Category</p>
                <p className="text-sm text-muted-foreground">Organize your quizzes</p>
              </div>
            </Link>
            <Link 
              href="/admin/quizzes/new" 
              className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted transition-colors"
            >
              <div className="h-10 w-10 rounded-lg bg-accent/10 flex items-center justify-center">
                <FileQuestion className="h-5 w-5 text-accent" />
              </div>
              <div>
                <p className="font-medium">Create Quiz</p>
                <p className="text-sm text-muted-foreground">Add a new quiz with questions</p>
              </div>
            </Link>
            <Link 
              href="/admin/leaderboard" 
              className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted transition-colors"
            >
              <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Trophy className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="font-medium">View Leaderboard</p>
                <p className="text-sm text-muted-foreground">See top performers</p>
              </div>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Getting Started</CardTitle>
            <CardDescription>How to set up your quiz platform</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-3">
              <div className="h-8 w-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold shrink-0">
                1
              </div>
              <div>
                <p className="font-medium">Create Categories</p>
                <p className="text-sm text-muted-foreground">
                  Start by creating categories to organize your quizzes
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <div className="h-8 w-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold shrink-0">
                2
              </div>
              <div>
                <p className="font-medium">Build Quizzes</p>
                <p className="text-sm text-muted-foreground">
                  Create quizzes with timed questions and multiple choice answers
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <div className="h-8 w-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold shrink-0">
                3
              </div>
              <div>
                <p className="font-medium">Publish & Share</p>
                <p className="text-sm text-muted-foreground">
                  Publish your quizzes so candidates can take them
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
