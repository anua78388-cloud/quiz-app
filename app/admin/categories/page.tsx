import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import CategoryList from '@/components/admin/category-list'
import CreateCategoryDialog from '@/components/admin/create-category-dialog'

export default async function CategoriesPage() {
  const supabase = await createClient()

  const { data: categories } = await supabase
    .from('categories')
    .select('*, quizzes(count)')
    .order('created_at', { ascending: false })

  return (
    <div className="p-6 md:p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Categories</h1>
          <p className="text-muted-foreground mt-1">
            Organize your quizzes into categories
          </p>
        </div>
        <CreateCategoryDialog />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Categories</CardTitle>
          <CardDescription>
            {categories?.length || 0} categories created
          </CardDescription>
        </CardHeader>
        <CardContent>
          <CategoryList categories={categories || []} />
        </CardContent>
      </Card>
    </div>
  )
}
