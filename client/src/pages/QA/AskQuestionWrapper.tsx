import { useState, useEffect } from "react";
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
import { Switch } from "@/components/ui/switch";
import { Question } from "@shared/schema";

// Define form schema
const formSchema = z.object({
  title: z.string().min(5, {
    message: "Title must be at least 5 characters",
  }).max(150, {
    message: "Title must not exceed 150 characters",
  }),
  content: z.string().min(20, {
    message: "Question must be at least 20 characters",
  }),
  tags: z.array(z.string()).optional().default([]),
  category: z.string().min(1, {
    message: "Please select a category",
  }),
  isAnonymous: z.boolean().default(false)
});

type FormValues = z.infer<typeof formSchema>;

// Function to create a question
const createQuestion = async (values: FormValues): Promise<Question> => {
  const response = await fetch('/api/questions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(values),
    credentials: 'include'
  });
  
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || 'Failed to create question');
  }
  
  return response.json();
};

const AskQuestionWrapper = () => {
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
    "Research Methods",
    "Other"
  ];

  // Initialize form with default values
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      content: "",
      tags: [],
      category: "",
      isAnonymous: false
    }
  });

  // State to handle successful submission and redirection
  const [submissionResult, setSubmissionResult] = useState<{id: number} | null>(null);

  // Navigate on successful submission
  useEffect(() => {
    if (submissionResult) {
      navigate(`/qa/${submissionResult.id}`);
    }
  }, [submissionResult, navigate]);

  // Handle form submission
  const onSubmit = async (values: FormValues) => {
    setIsSubmitting(true);
    try {
      const question = await createQuestion(values);
      
      toast({
        title: "Question posted",
        description: "Your question has been successfully posted.",
      });
      
      // Set the submission result to trigger navigation in useEffect
      setSubmissionResult(question);
    } catch (error) {
      let message = "Failed to post question. Please try again.";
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
            Ask a Question
          </CardTitle>
          <CardDescription>
            Get answers from the community and experts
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
                    <FormLabel>Question Title</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="What's your psychology question about?" 
                        className="border-2 border-primary/50 focus:border-primary"
                        {...field} 
                      />
                    </FormControl>
                    <FormDescription>
                      Be specific and imagine you're asking a question to another person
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
                    <FormLabel>Question Details</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Provide details about your question, including background information and what you're trying to understand" 
                        className="min-h-[200px] border-2 border-primary/50 focus:border-primary"
                        {...field} 
                      />
                    </FormControl>
                    <FormDescription>
                      Include all the information someone would need to answer your question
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
                      <FormLabel>Tags</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="anxiety, therapy, cognitive, research, etc." 
                          value={field.value ? field.value.join(", ") : ""}
                          className="border-2 border-primary/50 focus:border-primary"
                          onChange={(e) => {
                            const value = e.target.value;
                            // Split by commas and properly handle the case when a comma is at the end
                            field.onChange(value ? value.split(/,\s*/).map(tag => tag.trim()).filter(Boolean) : []);
                          }}
                          onKeyDown={(e) => {
                            // Add support for comma key press
                            if (e.key === ',' || e.key === 'Enter') {
                              e.preventDefault();
                              const currentValue = e.currentTarget.value;
                              if (currentValue.trim()) {
                                const currentTags = field.value || [];
                                const newTag = currentValue.trim().endsWith(',') 
                                  ? currentValue.slice(0, -1).trim() 
                                  : currentValue.trim();
                                
                                if (newTag && !currentTags.includes(newTag)) {
                                  const updatedTags = [...currentTags, newTag];
                                  field.onChange(updatedTags);
                                  e.currentTarget.value = '';
                                }
                              }
                            }
                          }}
                        />
                      </FormControl>
                      <FormDescription>
                        Add up to 5 tags to categorize your question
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
                      <FormLabel>Category</FormLabel>
                      <Select 
                        onValueChange={field.onChange} 
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger className="border-2 border-primary/50 hover:border-primary">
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
              
              <FormField
                control={form.control}
                name="isAnonymous"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                    <div className="space-y-0.5">
                      <FormLabel>Post Anonymously</FormLabel>
                      <FormDescription>
                        Your name and profile information will not be shown with this question
                      </FormDescription>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        className="border-2 border-primary/50 data-[state=checked]:border-primary [&>span]:shadow-md hover:[&>span]:shadow-lg [&>span]:bg-primary/90 data-[state=checked]:[&>span]:bg-primary"
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
              
              <div className="flex justify-end space-x-2">
                <Button 
                  type="button"
                  variant="outline"
                  onClick={() => navigate("/qa")}
                  className="border-2 border-primary/50 hover:border-primary"
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? "Submitting..." : "Post Question"}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
};

export default AskQuestionWrapper;