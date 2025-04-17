import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useLocation } from "wouter";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { insertArticleSchema } from "@shared/schema";

// Extend the schema with validation rules
const formSchema = insertArticleSchema.extend({
  title: z.string().min(5, {
    message: "Title must be at least 5 characters",
  }).max(200, {
    message: "Title must not exceed 200 characters",
  }),
  content: z.string().min(50, {
    message: "Content must be at least 50 characters",
  }),
  summary: z.string().max(500, {
    message: "Summary must not exceed 500 characters",
  }).optional(),
  coverImage: z.string().url({
    message: "Please enter a valid URL",
  }).optional().or(z.literal("")),
  tags: z.string().optional().transform(val => 
    val ? val.split(',').map(tag => tag.trim()).filter(Boolean) : []
  ),
  category: z.string().min(1, {
    message: "Please select a category",
  }),
  type: z.enum(["article", "case_study", "research_summary"]),
  visibility: z.enum(["public", "private", "followers"])
});

type FormValues = z.infer<typeof formSchema>;

const CreateArticle = () => {
  const { t } = useTranslation();
  const [_, setLocation] = useLocation();
  const { toast } = useToast();
  const { user } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Categories for the dropdown
  const categories = [
    "Clinical Psychology",
    "Cognitive Psychology",
    "Developmental Psychology",
    "Social Psychology",
    "Neuropsychology",
    "Educational Psychology",
    "Counseling",
    "Positive Psychology",
    "Psychotherapy",
    "Research Methods",
    "Other"
  ];

  // Initialize form with default values
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      content: "",
      summary: "",
      coverImage: "",
      tags: "",
      category: "",
      type: "article",
      visibility: "public"
    }
  });

  // Handle form submission
  const onSubmit = async (values: FormValues) => {
    setIsSubmitting(true);
    try {
      const response = await apiRequest("POST", "/api/articles", values);
      const article = await response.json();
      
      // Invalidate articles cache
      queryClient.invalidateQueries({ queryKey: ['/api/articles'] });
      
      toast({
        title: "Article created",
        description: "Your article has been successfully published.",
      });
      
      // Redirect to the new article
      setLocation(`/articles/${article.id}`);
    } catch (error) {
      let message = "Failed to create article. Please try again.";
      if (error instanceof Error) {
        message = error.message;
      }
      
      toast({
        title: "Error",
        description: message,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <Card className="max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle className="text-2xl font-heading">
            {t("articles.create.title")}
          </CardTitle>
          <CardDescription>
            Share your knowledge, insights, and research with the psychology community
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("articles.create.titleLabel")}</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder={t("articles.create.titlePlaceholder")} 
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="summary"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("articles.create.summaryLabel")}</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder={t("articles.create.summaryPlaceholder")} 
                        className="resize-none"
                        {...field} 
                      />
                    </FormControl>
                    <FormDescription>
                      A brief summary that will appear in article previews (max 500 characters)
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="content"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("articles.create.contentLabel")}</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder={t("articles.create.contentPlaceholder")} 
                        className="min-h-[300px]"
                        {...field} 
                      />
                    </FormControl>
                    <FormDescription>
                      Support for Markdown formatting is available
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="coverImage"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("articles.create.coverImageLabel")}</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder={t("articles.create.coverImagePlaceholder")} 
                        {...field} 
                      />
                    </FormControl>
                    <FormDescription>
                      Enter a URL for the cover image (optional)
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <div className="grid gap-6 md:grid-cols-2">
                <FormField
                  control={form.control}
                  name="tags"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("articles.create.tagsLabel")}</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder={t("articles.create.tagsPlaceholder")} 
                          {...field} 
                        />
                      </FormControl>
                      <FormDescription>
                        Add up to 5 tags to categorize your article
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="category"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("articles.create.categoryLabel")}</FormLabel>
                      <Select 
                        onValueChange={field.onChange} 
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a category" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {categories.map((category) => (
                            <SelectItem key={category} value={category}>
                              {category}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
              <div className="grid gap-6 md:grid-cols-2">
                <FormField
                  control={form.control}
                  name="type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("articles.create.typeLabel")}</FormLabel>
                      <Select 
                        onValueChange={field.onChange} 
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select article type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="article">Article</SelectItem>
                          <SelectItem value="case_study">Case Study</SelectItem>
                          <SelectItem value="research_summary">Research Summary</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="visibility"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("articles.create.visibilityLabel")}</FormLabel>
                      <Select 
                        onValueChange={field.onChange} 
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select visibility" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="public">
                            Public - Visible to everyone
                          </SelectItem>
                          <SelectItem value="followers">
                            Followers Only - Only visible to your followers
                          </SelectItem>
                          <SelectItem value="private">
                            Private - Only visible to you
                          </SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
              <div className="flex justify-end space-x-2">
                <Button 
                  type="button"
                  variant="outline"
                  onClick={() => setLocation("/articles")}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? t("articles.create.submitting") : t("articles.create.submitButton")}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
};

export default CreateArticle;
