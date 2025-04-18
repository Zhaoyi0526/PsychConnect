import { useState } from "react";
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

// Define form schema
const formSchema = z.object({
  name: z.string().min(3, {
    message: "Community name must be at least 3 characters",
  }).max(50, {
    message: "Community name must not exceed 50 characters",
  }),
  description: z.string().min(20, {
    message: "Description must be at least 20 characters",
  }).max(500, {
    message: "Description must not exceed 500 characters",
  }),
  coverImage: z.string().optional(),
  category: z.string().min(1, {
    message: "Please select a category",
  }),
  tags: z.array(z.string()).optional().default([]),
  isPrivate: z.boolean().default(false),
  requiresApproval: z.boolean().default(false)
});

type FormValues = z.infer<typeof formSchema>;

// Function to create a community
const createCommunity = async (values: FormValues): Promise<any> => {
  const response = await fetch('/api/communities', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(values),
    credentials: 'include'
  });
  
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || 'Failed to create community');
  }
  
  return response.json();
};

const CreateCommunityWrapper = () => {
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
    "Student Community",
    "Professional Network",
    "Research Group",
    "Support Group",
    "Special Interest Group",
    "Other"
  ];

  // Initialize form with default values
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      description: "",
      coverImage: "",
      category: "",
      tags: [],
      isPrivate: false,
      requiresApproval: false
    }
  });

  // Handle form submission
  const onSubmit = async (values: FormValues) => {
    setIsSubmitting(true);
    try {
      const community = await createCommunity(values);
      
      toast({
        title: "Community created",
        description: "Your community has been successfully created.",
      });
      
      // Redirect to the community detail page
      navigate(`/communities/${community.id}`);
    } catch (error) {
      let message = "Failed to create community. Please try again.";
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
            {t("communities.create.title")}
          </CardTitle>
          <CardDescription>
            Create a community for like-minded psychology enthusiasts
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("communities.create.nameLabel")}</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="Enter a name for your community" 
                        {...field} 
                      />
                    </FormControl>
                    <FormDescription>
                      Choose a clear, descriptive name for your community
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("communities.create.descriptionLabel")}</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Describe the purpose, rules and topics of your community" 
                        className="min-h-[150px]"
                        {...field} 
                      />
                    </FormControl>
                    <FormDescription>
                      Explain what your community is about and who should join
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
                    <FormLabel>{t("communities.create.coverImageLabel")}</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder={t("communities.create.coverImagePlaceholder")} 
                        {...field} 
                      />
                    </FormControl>
                    <FormDescription>
                      Enter a URL for the community cover image (optional)
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <div className="grid gap-6 md:grid-cols-2">
                <FormField
                  control={form.control}
                  name="category"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("communities.create.categoryLabel")}</FormLabel>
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
                
                <FormField
                  control={form.control}
                  name="tags"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("communities.create.tagsLabel")}</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder={t("communities.create.tagsPlaceholder")} 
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
              </div>
              
              <div className="space-y-4">
                <FormField
                  control={form.control}
                  name="isPrivate"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                      <div className="space-y-1 leading-none">
                        <FormLabel>{t("communities.create.privateLabel")}</FormLabel>
                        <FormDescription>
                          Private communities are only visible to members
                        </FormDescription>
                      </div>
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="requiresApproval"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                      <div className="space-y-1 leading-none">
                        <FormLabel>{t("communities.create.approvalLabel")}</FormLabel>
                        <FormDescription>
                          New members must be approved by community moderators
                        </FormDescription>
                      </div>
                    </FormItem>
                  )}
                />
              </div>
              
              <div className="flex justify-end space-x-2">
                <Button 
                  type="button"
                  variant="outline"
                  onClick={() => navigate("/communities")}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? t("communities.create.submitting") : t("communities.create.submitButton")}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
};

export default CreateCommunityWrapper;