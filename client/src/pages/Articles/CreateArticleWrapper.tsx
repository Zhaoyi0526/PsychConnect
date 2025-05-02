import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { useLocation } from "wouter";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

// Define form schema
const formSchema = z.object({
  title: z.string().min(5, {
    message: "Title must be at least 5 characters",
  }).max(150, {
    message: "Title must not exceed 150 characters",
  }),
  content: z.string().min(100, {
    message: "Content must be at least 100 characters",
  }),
  summary: z.string().min(10, {
    message: "Summary must be at least 10 characters",
  }).max(300, {
    message: "Summary must not exceed 300 characters",
  }),
  coverImage: z.string().optional(),
  tags: z.array(z.string()).optional().default([]),
  category: z.string().min(1, {
    message: "Please select a category",
  }),
  type: z.enum(["article", "research", "case-study", "opinion"]).default("article"),
  visibility: z.enum(["public", "private", "followers"]).default("public")
});

type FormValues = z.infer<typeof formSchema>;

// Function to create an article via API
const createArticle = async (values: FormValues): Promise<{ id: number }> => {
  const response = await fetch('/api/articles', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(values),
  });
  
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || 'Failed to create article');
  }
  
  return response.json();
};

const CreateArticleWrapper = () => {
  const { t } = useTranslation();
  const [_, navigate] = useLocation();
  const { toast } = useToast();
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
      tags: [],
      category: "",
      type: "article",
      visibility: "public"
    }
  });

  // Handle form submission
  const onSubmit = async (values: FormValues) => {
    setIsSubmitting(true);
    try {
      // Add user ID (will be extracted from session on server)
      const articleToCreate = {
        ...values,
        userId: 1, // This will be replaced by the server with the actual logged-in user ID
      };
      
      const article = await createArticle(articleToCreate);
      
      toast({
        title: "Article created",
        description: "Your article has been successfully published.",
      });
      
      // Redirect to the articles list or detail page
      navigate(`/articles/${article.id}`);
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
      console.error("Error creating article:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <Card className="max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle className="text-2xl font-heading">
            Write a New Article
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
                    <FormLabel>Article Title</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="Enter a clear, descriptive title" 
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
                    <FormLabel>Summary</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Write a brief overview of your article (will appear in listings)" 
                        className="resize-none"
                        {...field} 
                      />
                    </FormControl>
                    <FormDescription>
                      A brief summary that will appear in article listings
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
                    <FormLabel>Cover Image URL</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="https://example.com/image.jpg" 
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
              
              <FormField
                control={form.control}
                name="content"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Article Content</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Write your article content here. Include an introduction, main points, and a conclusion." 
                        className="min-h-[300px]"
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <div className="grid gap-6 md:grid-cols-2">
                <FormField
                  control={form.control}
                  name="tags"
                  render={({ field }) => {
                    // Local state for the input field
                    const [currentTag, setCurrentTag] = useState("");
                    
                    // Function to add a tag
                    const addTag = () => {
                      if (currentTag.trim()) {
                        const updatedTags = [...(field.value || []), currentTag.trim()];
                        field.onChange(updatedTags);
                        setCurrentTag("");
                      }
                    };
                    
                    // Function to remove a tag
                    const removeTag = (index: number) => {
                      const updatedTags = [...field.value];
                      updatedTags.splice(index, 1);
                      field.onChange(updatedTags);
                    };
                    
                    return (
                      <FormItem>
                        <FormLabel>Tags</FormLabel>
                        <div className="space-y-2">
                          {/* Display existing tags */}
                          <div className="flex flex-wrap gap-2">
                            {field.value?.map((tag, index) => (
                              <div 
                                key={index} 
                                className="flex items-center gap-1 px-3 py-1 bg-primary/10 text-primary rounded-full"
                              >
                                <span>{tag}</span>
                                <button 
                                  type="button" 
                                  onClick={() => removeTag(index)}
                                  className="text-primary hover:text-primary/80"
                                >
                                  ×
                                </button>
                              </div>
                            ))}
                          </div>
                          
                          {/* Input for new tags */}
                          <div className="flex gap-2">
                            <FormControl>
                              <Input
                                placeholder="Add a tag and press Enter"
                                value={currentTag}
                                onChange={(e) => setCurrentTag(e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter' || e.key === ',') {
                                    e.preventDefault();
                                    addTag();
                                  }
                                }}
                              />
                            </FormControl>
                            <Button 
                              type="button" 
                              onClick={addTag}
                              variant="outline"
                              className="shrink-0"
                            >
                              Add
                            </Button>
                          </div>
                        </div>
                        <FormDescription>
                          Type a tag and press Enter, or use comma to separate tags
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    );
                  }}
                />
                
                <FormField
                  control={form.control}
                  name="category"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Category</FormLabel>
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
                      <FormLabel>Article Type</FormLabel>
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
                          <SelectItem value="article">
                            Standard Article
                          </SelectItem>
                          <SelectItem value="research">
                            Research Paper
                          </SelectItem>
                          <SelectItem value="case-study">
                            Case Study
                          </SelectItem>
                          <SelectItem value="opinion">
                            Opinion/Editorial
                          </SelectItem>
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
                      <FormLabel>Visibility</FormLabel>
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
                  onClick={() => navigate("/articles")}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? "Submitting..." : "Publish Article"}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
};

export default CreateArticleWrapper;