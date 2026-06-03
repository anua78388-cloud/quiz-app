'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { toast } from 'sonner'
import { MoreHorizontal, Pencil, Trash2, Eye, EyeOff, FileQuestion } from 'lucide-react'
import { format } from 'date-fns'

interface Quiz {
  id: string
  title: string
  description: string | null
  is_published: boolean
  created_at: string
  category: { id: string; name: string } | null
  questions: { count: number }[]
}

interface QuizListProps {
  quizzes: Quiz[]
}

export default function QuizList({ quizzes }: QuizListProps) {
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const router = useRouter()

  const handleTogglePublish = async (quiz: Quiz) => {
    const supabase = createClient()
    const { error } = await supabase
      .from('quizzes')
      .update({ is_published: !quiz.is_published, updated_at: new Date().toISOString() })
      .eq('id', quiz.id)

    if (error) {
      toast.error(error.message)
    } else {
      toast.success(quiz.is_published ? 'Quiz unpublished' : 'Quiz published')
      router.refresh()
    }
  }

  const handleDelete = async () => {
    if (!deleteId) return

    const supabase = createClient()
    const { error } = await supabase
      .from('quizzes')
      .delete()
      .eq('id', deleteId)

    if (error) {
      toast.error(error.message)
    } else {
      toast.success('Quiz deleted')
      setDeleteId(null)
      router.refresh()
    }
  }

  if (quizzes.length === 0) {
    return (
      <div className="text-center py-12">
        <FileQuestion className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
        <h3 className="text-lg font-medium">No quizzes yet</h3>
        <p className="text-muted-foreground mt-1">
          Create your first quiz to get started
        </p>
        <Button asChild className="mt-4">
          <Link href="/admin/quizzes/new">Create Quiz</Link>
        </Button>
      </div>
    )
  }

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Title</TableHead>
            <TableHead>Category</TableHead>
            <TableHead>Questions</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Created</TableHead>
            <TableHead className="w-[70px]"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {quizzes.map((quiz) => (
            <TableRow key={quiz.id}>
              <TableCell>
                <Link 
                  href={`/admin/quizzes/${quiz.id}`}
                  className="font-medium hover:text-primary transition-colors"
                >
                  {quiz.title}
                </Link>
                {quiz.description && (
                  <p className="text-sm text-muted-foreground truncate max-w-[200px]">
                    {quiz.description}
                  </p>
                )}
              </TableCell>
              <TableCell>
                {quiz.category ? (
                  <Badge variant="secondary">{quiz.category.name}</Badge>
                ) : (
                  <span className="text-muted-foreground">-</span>
                )}
              </TableCell>
              <TableCell>{quiz.questions?.[0]?.count ?? 0}</TableCell>
              <TableCell>
                <Badge variant={quiz.is_published ? 'default' : 'outline'}>
                  {quiz.is_published ? 'Published' : 'Draft'}
                </Badge>
              </TableCell>
              <TableCell className="text-muted-foreground">
                {format(new Date(quiz.created_at), 'MMM d, yyyy')}
              </TableCell>
              <TableCell>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem asChild>
                      <Link href={`/admin/quizzes/${quiz.id}`}>
                        <Pencil className="h-4 w-4 mr-2" />
                        Edit
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleTogglePublish(quiz)}>
                      {quiz.is_published ? (
                        <>
                          <EyeOff className="h-4 w-4 mr-2" />
                          Unpublish
                        </>
                      ) : (
                        <>
                          <Eye className="h-4 w-4 mr-2" />
                          Publish
                        </>
                      )}
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      onClick={() => setDeleteId(quiz.id)}
                      className="text-destructive"
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Quiz</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this quiz? This will also delete all questions 
              and answers. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
