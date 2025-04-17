import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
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
  title: z.string().min(3, {
    message: "Title must be at least 3 characters",
  }).max(100, {
    message: "Title must not exceed 100 characters",
  }),
  description: z.string().min(20, {
    message: "Description must be at least 20 characters",
  }).max(500, {
    message: "Description must not exceed 500 characters",
  }),
  coverImage: z.string().optional(),
  type: z.enum(["book", "article", "video", "tool", "other"]),
  category: z.string().min(1, {
    message: "Please select a category",
  }),
  author: z.string().optional(),
  difficulty: z.enum(["beginner", "intermediate", "advanced"]).optional(),
  link: z.string().url({
    message: "Please enter a valid URL",
  }),
  tags: z.array(z.string()).optional().default([])
});

type FormValues = z.infer<typeof formSchema>;

// Mock function to simulate creating a resource
const mockCreateResource = async (values: FormValues): Promise<{ id: number }> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({ id: Math.floor(Math.random() * 1000) + 1 });
    }, 1000);
  });
};

const CreateResourceWrapper = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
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
    "Assessment Tools",
    "Therapy Techniques",
    "Self-Help",
    "Other"
  ];

  // Initialize form with default values
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      description: "",
      coverImage: "",
      type: "book",
      category: "",
      author: "",
      difficulty: "intermediate",
      link: "",
      tags: []
    }
  });

  // Handle form submission
  const onSubmit = async (values: FormValues) => {
    setIsSubmitting(true);
    try {
      const resource = await mockCreateResource(values);
      
      toast({
        title: "Resource added",
        description: "Your resource has been successfully added.",
      });
      
      // Redirect to the resource detail page
      navigate(`/resources/${resource.id}`);
    } catch (error) {
      let message = "Failed to add resource. Please try again.";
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
            {t("resources.add.title")}
          </CardTitle>
          <CardDescription>
            Share valuable psychology resources with the community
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
                    <FormLabel>{t("resources.add.titleLabel")}</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder={t("resources.add.titlePlaceholder")} 
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("resources.add.descriptionLabel")}</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder={t("resources.add.descriptionPlaceholder")} 
                        className="min-h-[150px]"
                        {...field} 
                      />
                    </FormControl>
                    <FormDescription>
                      Explain what this resource covers and why it's valuable
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <div className="grid gap-6 md:grid-cols-2">
                <FormField
                  control={form.control}
                  name="type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("resources.add.typeLabel")}</FormLabel>
                      <Select 
                        onValueChange={field.onChange} 
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select resource type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="book">Book</SelectItem>
                          <SelectItem value="article">Article</SelectItem>
                          <SelectItem value="video">Video</SelectItem>
                          <SelectItem value="tool">Tool</SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="category"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("resources.add.categoryLabel")}</FormLabel>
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
                  name="author"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("resources.add.authorLabel")}</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder={t("resources.add.authorPlaceholder")} 
                          {...field} 
                        />
                      </FormControl>
                      <FormDescription>
                        Who created this resource (optional)
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="difficulty"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("resources.add.difficultyLabel")}</FormLabel>
                      <Select 
                        onValueChange={field.onChange} 
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select difficulty level" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="beginner">Beginner</SelectItem>
                          <SelectItem value="intermediate">Intermediate</SelectItem>
                          <SelectItem value="advanced">Advanced</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
              <FormField
                control={form.control}
                name="link"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("resources.add.linkLabel")}</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder={t("resources.add.linkPlaceholder")} 
                        {...field} 
                      />
                    </FormControl>
                    <FormDescription>
                      URL where this resource can be accessed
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
                    <FormLabel>{t("resources.add.coverImageLabel")}</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder={t("resources.add.coverImagePlaceholder")} 
                        {...field} 
                      />
                    </FormControl>
                    <FormDescription>
                      Enter a URL for the resource cover image (optional)
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="tags"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("resources.add.tagsLabel")}</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder={t("resources.add.tagsPlaceholder")} 
                        value={field.value ? field.value.join(", ") : ""}
                        onChange={(e) => {
                          const value = e.target.value;
                          field.onChange(value ? value.split(",").map(tag => tag.trim()).filter(Boolean) : []);
                        }}
                      />
                    </FormControl>
                    <FormDescription>
                      Enter tags separated by commas
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <div className="flex justify-end space-x-2">
                <Button 
                  type="button"
                  variant="outline"
                  onClick={() => navigate("/resources")}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? t("resources.add.submitting") : t("resources.add.submitButton")}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
};

export default CreateResourceWrapper;