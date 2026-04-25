import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Edit, Trash2, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";

export default function ArticleManager() {
    const [editingArticle, setEditingArticle] = useState(null);
    const [dialogOpen, setDialogOpen] = useState(false);
    const queryClient = useQueryClient();

    const { data: articles = [] } = useQuery({
        queryKey: ['allArticles'],
        queryFn: () => base44.entities.Article.list('-created_date')
    });

    const createMutation = useMutation({
        mutationFn: (data) => base44.entities.Article.create(data),
        onSuccess: () => {
            queryClient.invalidateQueries(['allArticles']);
            queryClient.invalidateQueries(['articles']);
            toast.success("Article created successfully");
            setDialogOpen(false);
            setEditingArticle(null);
        }
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, data }) => base44.entities.Article.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries(['allArticles']);
            queryClient.invalidateQueries(['articles']);
            toast.success("Article updated successfully");
            setDialogOpen(false);
            setEditingArticle(null);
        }
    });

    const deleteMutation = useMutation({
        mutationFn: (id) => base44.entities.Article.delete(id),
        onSuccess: () => {
            queryClient.invalidateQueries(['allArticles']);
            queryClient.invalidateQueries(['articles']);
            toast.success("Article deleted successfully");
        }
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const data = {
            title: formData.get('title'),
            slug: formData.get('slug'),
            excerpt: formData.get('excerpt'),
            content: formData.get('content'),
            cover_image: formData.get('cover_image'),
            category: formData.get('category'),
            read_time: parseInt(formData.get('read_time')) || 5,
            is_published: formData.get('is_published') === 'true',
            published_date: formData.get('published_date') || new Date().toISOString().split('T')[0]
        };

        if (editingArticle) {
            updateMutation.mutate({ id: editingArticle.id, data });
        } else {
            createMutation.mutate(data);
        }
    };

    const togglePublish = (article) => {
        updateMutation.mutate({
            id: article.id,
            data: { ...article, is_published: !article.is_published }
        });
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap justify-between items-center gap-3">
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900">Article Management</h2>
                <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                    <DialogTrigger asChild>
                        <Button onClick={() => setEditingArticle(null)}>
                            <Plus className="h-4 w-4 mr-2" />
                            New Article
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="w-[95vw] max-w-3xl max-h-[90vh] overflow-y-auto">
                        <DialogHeader>
                            <DialogTitle>{editingArticle ? 'Edit Article' : 'Create New Article'}</DialogTitle>
                        </DialogHeader>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <Label htmlFor="title">Title</Label>
                                <Input
                                    id="title"
                                    name="title"
                                    defaultValue={editingArticle?.title}
                                    required
                                />
                            </div>
                            <div>
                                <Label htmlFor="slug">Slug (URL-friendly)</Label>
                                <Input
                                    id="slug"
                                    name="slug"
                                    defaultValue={editingArticle?.slug}
                                    placeholder="my-article-title"
                                    required
                                />
                            </div>
                            <div>
                                <Label htmlFor="excerpt">Excerpt</Label>
                                <Textarea
                                    id="excerpt"
                                    name="excerpt"
                                    defaultValue={editingArticle?.excerpt}
                                    rows={3}
                                    required
                                />
                            </div>
                            <div>
                                <Label htmlFor="content">Content (Markdown supported)</Label>
                                <Textarea
                                    id="content"
                                    name="content"
                                    defaultValue={editingArticle?.content}
                                    rows={10}
                                    required
                                />
                            </div>
                            <div>
                                <Label htmlFor="cover_image">Cover Image URL</Label>
                                <Input
                                    id="cover_image"
                                    name="cover_image"
                                    type="url"
                                    defaultValue={editingArticle?.cover_image}
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="category">Category</Label>
                                    <Select name="category" defaultValue={editingArticle?.category || 'general'}>
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="financial_planning">Financial Planning</SelectItem>
                                            <SelectItem value="investing">Investing</SelectItem>
                                            <SelectItem value="budgeting">Budgeting</SelectItem>
                                            <SelectItem value="retirement">Retirement</SelectItem>
                                            <SelectItem value="debt_management">Debt Management</SelectItem>
                                            <SelectItem value="general">General</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div>
                                    <Label htmlFor="read_time">Read Time (minutes)</Label>
                                    <Input
                                        id="read_time"
                                        name="read_time"
                                        type="number"
                                        defaultValue={editingArticle?.read_time || 5}
                                    />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="published_date">Published Date</Label>
                                    <Input
                                        id="published_date"
                                        name="published_date"
                                        type="date"
                                        defaultValue={editingArticle?.published_date || new Date().toISOString().split('T')[0]}
                                    />
                                </div>
                                <div>
                                    <Label htmlFor="is_published">Status</Label>
                                    <Select name="is_published" defaultValue={String(editingArticle?.is_published ?? false)}>
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="true">Published</SelectItem>
                                            <SelectItem value="false">Draft</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                            <div className="flex justify-end gap-2">
                                <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                                    Cancel
                                </Button>
                                <Button type="submit">
                                    {editingArticle ? 'Update' : 'Create'}
                                </Button>
                            </div>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>

            <div className="grid gap-4">
                {articles.map((article) => (
                    <Card key={article.id}>
                        <CardHeader>
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                                <div className="flex-1 min-w-0">
                                    <div className="flex flex-wrap items-center gap-2 mb-2">
                                        <CardTitle className="text-base sm:text-lg break-words">{article.title}</CardTitle>
                                        {article.is_published ? (
                                            <Badge className="bg-green-100 text-green-700">Published</Badge>
                                        ) : (
                                            <Badge className="bg-slate-100 text-slate-700">Draft</Badge>
                                        )}
                                    </div>
                                    <p className="text-sm text-slate-500 break-all">
                                        Slug: {article.slug} • {article.published_date && format(new Date(article.published_date), 'MMM d, yyyy')}
                                    </p>
                                </div>
                                <div className="flex gap-2 flex-shrink-0">
                                    <Button
                                        size="icon"
                                        variant="outline"
                                        onClick={() => togglePublish(article)}
                                        title={article.is_published ? 'Unpublish' : 'Publish'}
                                    >
                                        {article.is_published ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                    </Button>
                                    <Button
                                        size="icon"
                                        variant="outline"
                                        onClick={() => {
                                            setEditingArticle(article);
                                            setDialogOpen(true);
                                        }}
                                    >
                                        <Edit className="h-4 w-4" />
                                    </Button>
                                    <Button
                                        size="icon"
                                        variant="outline"
                                        onClick={() => {
                                            if (confirm('Delete this article?')) {
                                                deleteMutation.mutate(article.id);
                                            }
                                        }}
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <p className="text-slate-600">{article.excerpt}</p>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    );
}