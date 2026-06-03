import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Brain, Shield } from 'lucide-react'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold tracking-tight text-primary mb-2">
            QUIZ.IO
          </h1>
          <p className="text-muted-foreground">
            Select your role to continue
          </p>
        </div>

        {/* Role Selection Cards */}
        <div className="space-y-4">
          <Card className="border-border/50 hover:border-primary/50 transition-colors cursor-pointer group">
            <Link href="/auth/login?role=candidate" className="block">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                    <Brain className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">Candidate</CardTitle>
                    <CardDescription>Take quizzes and compete</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <Button className="w-full" variant="default">
                  Continue as Candidate
                </Button>
              </CardContent>
            </Link>
          </Card>

          <Card className="border-border/50 hover:border-accent/50 transition-colors cursor-pointer group">
            <Link href="/auth/login?role=admin" className="block">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-lg bg-accent/10 flex items-center justify-center group-hover:bg-accent/20 transition-colors">
                    <Shield className="h-6 w-6 text-accent" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">Admin</CardTitle>
                    <CardDescription>Create and manage quizzes</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <Button className="w-full" variant="outline">
                  Continue as Admin
                </Button>
              </CardContent>
            </Link>
          </Card>
        </div>

        {/* Footer */}
        <p className="text-center text-sm text-muted-foreground mt-8">
          New here?{' '}
          <Link href="/auth/register" className="text-primary hover:underline font-medium">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  )
}
